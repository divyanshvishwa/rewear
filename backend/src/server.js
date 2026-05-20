require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const app = require('./app');
const connectDB = require('./config/db');
const initSocket = require('./sockets');
const notificationService = require('./services/notificationService');
const messageController = require('./controllers/messageController');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: true, credentials: true },
  });

  initSocket(io);
  notificationService.setIO(io);
  messageController.setIO(io);

  server.listen(PORT, () => {
    console.log(`✓ ReWear API listening on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => console.error('unhandledRejection', reason));
process.on('uncaughtException', (err) => console.error('uncaughtException', err));
