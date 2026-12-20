import crypto from 'node:crypto';

/**
 * Labelled Mock Payment Adapter for Day 6 Payment Sandbox.
 * Used when live Razorpay sandbox credentials are not configured.
 * Supports Cash, UPI (Demo), and Card (Sandbox) with deterministic success and failure simulation.
 */
export class MockPaymentSandboxAdapter {
  static get ADAPTER_NAME() {
    return 'ZepGo Mock Payment Adapter (No Live Charges)';
  }

  static processPayment({ rideId, amount, method, simulateFailure = false }) {
    const cleanMethod = String(method || 'UPI (Demo)');
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return {
        ok: false,
        status: 'failed',
        referenceCode: `FAIL-${rideId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        adapter: MockPaymentSandboxAdapter.ADAPTER_NAME,
        error: 'Invalid payment amount.'
      };
    }

    if (simulateFailure) {
      return {
        ok: false,
        status: 'failed',
        referenceCode: `MOCK-FAIL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        adapter: MockPaymentSandboxAdapter.ADAPTER_NAME,
        error: `${cleanMethod} sandbox declined the test transaction (simulated failure). Please retry or switch to Cash.`
      };
    }

    const prefix =
      cleanMethod === 'Cash'
        ? 'CASH'
        : cleanMethod === 'Card (Sandbox)'
          ? 'MOCK-CARD'
          : 'MOCK-UPI';

    return {
      ok: true,
      status: cleanMethod === 'Cash' ? 'authorized' : 'paid',
      referenceCode: `${prefix}-${rideId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      adapter: MockPaymentSandboxAdapter.ADAPTER_NAME
    };
  }
}
