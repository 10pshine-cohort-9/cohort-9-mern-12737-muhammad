require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const { sequelize } = require('./src/models');
const logger = require('./src/config/logger');

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach Socket.IO to App
app.set('io', io);

// Handle Socket connections with Clerk Auth
io.on('connection', (socket) => {
  const userId = socket.handshake.auth?.userId;
  if (userId) {
    socket.join(`user_${userId}`);
    logger.info(`Socket connected and joined user_${userId}`);
  } else {
    logger.info('Socket connected without userId');
  }

  socket.on('disconnect', () => {
    logger.info('Socket disconnected');
  });
});

// Sync database and start listening
const startServer = async () => {
  try {
    logger.info('Connecting to MySQL database...');
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
      logger.info('Database models synced.');
    }

    httpServer.listen(PORT, () => {
      logger.info(`Server with Socket.IO is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    logger.fatal(error, 'Failed to start server');
    process.exit(1);
  }
};

startServer();
