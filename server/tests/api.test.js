import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { initDatabase } from '../src/db/database.js';
import { createApp } from '../src/app.js';

async function withServer(fn) {
  const db = initDatabase(':memory:');
  const app = createApp(db, null);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl, db);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
}

async function jsonFetch(baseUrl, path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('Day 4 & Day 5 API lifecycle, permissions, duplicate/race guards, and persistence', async () => {
  await withServer(async (baseUrl) => {
    // 1. Unauthenticated profile is rejected & unregistered login is rejected
    const unauth = await jsonFetch(baseUrl, '/api/profile');
    assert.equal(unauth.status, 401);

    const unknownLogin = await jsonFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'notregistered@example.com', password: 'randompassword' }
    });
    assert.equal(unknownLogin.status, 401);

    // 2. Rider demo login + profile update
    const riderLogin = await jsonFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { demoRole: 'rider' }
    });
    assert.equal(riderLogin.status, 200);
    const riderToken = riderLogin.data.token;
    assert.equal(riderLogin.data.user.role, 'rider');

    const profUpdate = await jsonFetch(baseUrl, '/api/profile', {
      method: 'PATCH',
      token: riderToken,
      body: { fullName: 'Aarav P.', preferredVehicle: 'SUV' }
    });
    assert.equal(profUpdate.status, 200);
    assert.equal(profUpdate.data.user.fullName, 'Aarav P.');

    // 3. Fare estimate validation
    const badFare = await jsonFetch(baseUrl, '/api/fares/estimate', {
      method: 'POST',
      body: { distanceKm: -5 }
    });
    assert.equal(badFare.status, 400);

    const goodFare = await jsonFetch(baseUrl, '/api/fares/estimate', {
      method: 'POST',
      body: { distanceKm: 10, promoCode: 'ZEPGO20' }
    });
    assert.equal(goodFare.status, 200);
    assert.equal(goodFare.data.promoValid, true);
    assert.equal(goodFare.data.quotes.length, 5);

    // 4. Create ride with autoMatch=false (requested state) + duplicate idempotency check
    const idemKey = 'idem_test_1';
    const createRes = await jsonFetch(baseUrl, '/api/rides', {
      method: 'POST',
      token: riderToken,
      body: {
        city: 'Ahmedabad, IN',
        pickup: 'Navrangpura Bus Stand, Ahmedabad',
        dropoff: 'SG Highway, Bodakdev, Ahmedabad',
        distanceKm: 8.5,
        etaMin: 22,
        vehicle: 'Sedan',
        paymentMethod: 'UPI (Demo)',
        idempotencyKey: idemKey,
        autoMatch: false
      }
    });
    assert.equal(createRes.status, 201);
    const rideId = createRes.data.ride.id;
    assert.equal(createRes.data.ride.status, 'requested');

    const dupRes = await jsonFetch(baseUrl, '/api/rides', {
      method: 'POST',
      token: riderToken,
      body: {
        city: 'Ahmedabad, IN',
        pickup: 'Navrangpura Bus Stand, Ahmedabad',
        dropoff: 'SG Highway, Bodakdev, Ahmedabad',
        distanceKm: 8.5,
        etaMin: 22,
        vehicle: 'Sedan',
        paymentMethod: 'UPI (Demo)',
        idempotencyKey: idemKey,
        autoMatch: false
      }
    });
    assert.equal(dupRes.status, 409);

    // 4b. Rider CANNOT mark their own ride completed without driver acceptance
    const riderCompleteAttempt = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: riderToken,
      body: { status: 'completed', demoAdvance: true }
    });
    assert.equal(riderCompleteAttempt.status, 403);

    // 5. Two drivers race to accept the same ride — first wins, second gets 409 Conflict
    const drv1Login = await jsonFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { demoRole: 'driver' }
    });
    const drv1Token = drv1Login.data.token;

    const drv2Login = await jsonFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'vikram.driver@zepgo.demo', password: 'demo1234', role: 'driver' }
    });
    const drv2Token = drv2Login.data.token;

    const accept1 = await jsonFetch(baseUrl, `/api/rides/${rideId}/accept`, {
      method: 'POST',
      token: drv1Token
    });
    assert.equal(accept1.status, 200);
    assert.equal(accept1.data.ride.status, 'accepted');

    const accept2 = await jsonFetch(baseUrl, `/api/rides/${rideId}/accept`, {
      method: 'POST',
      token: drv2Token
    });
    assert.equal(accept2.status, 409);

    // 6. Invalid transition & wrong PIN blocked; valid flow succeeds
    const invalidJump = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: drv1Token,
      body: { status: 'completed' }
    });
    assert.equal(invalidJump.status, 409);

    const arrived = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: drv1Token,
      body: { status: 'arrived' }
    });
    assert.equal(arrived.status, 200);

    const wrongPin = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: drv1Token,
      body: { status: 'in_progress', tripPin: '0000' }
    });
    assert.equal(wrongPin.status, 400);

    const started = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: drv1Token,
      body: { status: 'in_progress', tripPin: createRes.data.ride.tripPin }
    });
    assert.equal(started.status, 200);
    assert.equal(started.data.ride.status, 'in_progress');

    const completed = await jsonFetch(baseUrl, `/api/rides/${rideId}/status`, {
      method: 'PATCH',
      token: drv1Token,
      body: { status: 'completed' }
    });
    assert.equal(completed.status, 200);
    assert.equal(completed.data.ride.status, 'completed');

    // 7. Rider rates completed trip
    const rated = await jsonFetch(baseUrl, `/api/rides/${rideId}/rating`, {
      method: 'POST',
      token: riderToken,
      body: { stars: 5, tags: ['On-time pickup'], comment: 'Great trip!' }
    });
    assert.equal(rated.status, 200);
    assert.equal(rated.data.ride.ratingStars, 5);

    // 8. Day 6 Payment Sandbox: failed payment blocked (402), receipt & checkout retry
    const failedBooking = await jsonFetch(baseUrl, '/api/rides', {
      method: 'POST',
      token: riderToken,
      body: {
        city: 'Ahmedabad, IN',
        pickup: 'Navrangpura Bus Stand, Ahmedabad',
        dropoff: 'SG Highway, Bodakdev, Ahmedabad',
        distanceKm: 7.2,
        etaMin: 18,
        vehicle: 'SUV',
        paymentMethod: 'Card (Sandbox)',
        simulatePaymentFailure: true
      }
    });
    assert.equal(failedBooking.status, 402);
    assert.equal(failedBooking.data.payment.status, 'failed');

    const receiptRes = await jsonFetch(baseUrl, `/api/payments/${rideId}/receipt`, {
      token: riderToken
    });
    assert.equal(receiptRes.status, 200);
    assert.equal(receiptRes.data.receipt.rideId, rideId);
    assert.ok(receiptRes.data.receipt.adapter.includes('Mock Payment Adapter'));

    // Cross-user receipt access is blocked
    const otherUserReg = await jsonFetch(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Other Rider',
        identifier: 'other.rider@zepgo.demo',
        password: 'password123',
        role: 'rider',
        city: 'Ahmedabad, IN'
      }
    });
    assert.equal(otherUserReg.status, 201);
    const forbiddenReceipt = await jsonFetch(baseUrl, `/api/payments/${rideId}/receipt`, {
      token: otherUserReg.data.token
    });
    assert.equal(forbiddenReceipt.status, 403);

    // 9. Day 6 Safety & Privacy Controls + Account Deletion
    const safetyLog = await jsonFetch(baseUrl, '/api/safety/report', {
      method: 'POST',
      token: riderToken,
      body: { rideId, reportType: 'trip_share', details: 'Shared live link with family contact (prototype).' }
    });
    assert.equal(safetyLog.status, 201);
    assert.ok(safetyLog.data.prototypeNotice.includes('NOT connected'));

    const privPatch = await jsonFetch(baseUrl, '/api/privacy/preferences', {
      method: 'PATCH',
      token: riderToken,
      body: { promotionalUpdates: false, shareLiveLocation: false }
    });
    assert.equal(privPatch.status, 200);
    assert.equal(privPatch.data.preferences.shareLiveLocation, false);

    const delReq = await jsonFetch(baseUrl, '/api/privacy/delete-account', {
      method: 'POST',
      token: otherUserReg.data.token,
      body: { reason: 'Day 6 privacy verification test' }
    });
    assert.equal(delReq.status, 200);
    assert.equal(delReq.data.requested, true);

    // 10. Day 6 Admin Dashboard RBAC & Management (Riders blocked 403; Admin allowed 200)
    const riderAdminAttempt = await jsonFetch(baseUrl, '/api/admin/overview', { token: riderToken });
    assert.equal(riderAdminAttempt.status, 403);

    const adminLogin = await jsonFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { demoRole: 'admin' }
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    const overview = await jsonFetch(baseUrl, '/api/admin/overview', { token: adminToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.stats.totalRides >= 1);
    assert.ok(overview.data.riders.every((r) => !('password_hash' in r)));

    const approveDriver = await jsonFetch(baseUrl, '/api/admin/drivers/drv_pending_1/approval', {
      method: 'PATCH',
      token: adminToken,
      body: { approvalStatus: 'approved' }
    });
    assert.equal(approveDriver.status, 200);
    assert.equal(approveDriver.data.approvalStatus, 'approved');

    const updatePrice = await jsonFetch(baseUrl, '/api/admin/pricing/Sedan', {
      method: 'PATCH',
      token: adminToken,
      body: { baseFare: 70, perKmRate: 18, platformFee: 12 }
    });
    assert.equal(updatePrice.status, 200);
    assert.equal(updatePrice.data.pricing.base_fare, 70);

    const resolveTicket = await jsonFetch(baseUrl, '/api/admin/tickets/TKT-101', {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'resolved', resolutionNote: 'Receipt verified in sandbox.' }
    });
    assert.equal(resolveTicket.status, 200);
    assert.equal(resolveTicket.data.ticket.status, 'resolved');
  });
});
