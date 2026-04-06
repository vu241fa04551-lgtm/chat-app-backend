const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');

// Create HTTP server
const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins (change for production)
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'], // Use WebSocket and polling
});

// Load Socket.IO event handlers
require('./sockets/socket')(io);

// Get PORT from environment or use default
const PORT = process.env.PORT || 5000;

// ============================================
// START SERVER
// ============================================

const startServer = () => {
  server.listen(PORT, () => {
    console.log('');
    console.log('╔════════════════════════════════════════╗');
    console.log('║   🚀 CHAT APP BACKEND STARTED! 🚀      ║');
    console.log('╠════════════════════════════════════════╣');
    console.log(`║  Server: http://localhost:${PORT}${' '.repeat(20 - PORT.toString().length)}║`);
    console.log(`║  Environment: ${process.env.NODE_ENV || 'development'}${' '.repeat(21 - (process.env.NODE_ENV || 'development').length)}║`);
    console.log(`║  Socket.IO: ws://localhost:${PORT}${' '.repeat(19 - PORT.toString().length)}║`);
    console.log('╚════════════════════════════════════════╝');
    console.log('');
    console.log('Available Routes:');
    console.log('  GET    /                       - Chat UI');
    console.log('  POST   /api/users              - Create/login user');
    console.log('  GET    /api/users              - List all users');
    console.log('  GET    /api/users/:id          - Get specific user');
    console.log('  POST   /api/messages           - Send message');
    console.log('  GET    /api/messages/:u1/:u2   - Get chat history');
    console.log('  GET    /api/messages/user/:id  - Get user messages');
    console.log('');
    console.log('🔥 FULL CHAT SYSTEM READY');
  });
};

// ============================================
// ERROR HANDLING
// ============================================

// Handle uncaught errors
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Start the server
startServer();
