import http from 'node:http';
import { Server } from 'socket.io';
import { initDatabase } from './db/database.js';
import { advanceSyntheticGpsForRide, createApp } from './app.js';
import { serializeRide } from './services/ride-engine.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const db = initDatabase();
const server = http.createServer();

const io = new Server(server, {
  cors: {
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(','),
    credentials: true
  }
});

const app = createApp(db, io);
server.on('request', app);

io.on('connection', (socket) => {
  socket.on('ride:subscribe', (rideId) => {
    if (rideId) socket.join(`ride:${rideId}`);
  });

  socket.on('ride:unsubscribe', (rideId) => {
    if (rideId) socket.leave(`ride:${rideId}`);
  });
});

// Synthetic GPS stream every 3 seconds for active rides
setInterval(() => {
  const activeRows = db.prepare(`
    SELECT * FROM rides WHERE status IN ('accepted', 'in_progress')
  `).all();

  for (const row of activeRows) {
    const updated = advanceSyntheticGpsForRide(db, row);
    const ride = serializeRide(db, updated);
    io.emit('ride:gps', ride);
    io.to(`ride:${ride.id}`).emit('ride:gps', ride);
  }
}, 3000);

server.listen(PORT, () => {
  console.log(`ZepGo API + Socket.IO server listening on http://localhost:${PORT}`);
});
