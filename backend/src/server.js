import dotenv from 'dotenv';
import app from './app.js';
import prisma from './config/prisma.js';

// Load environment variables from .env file
dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Smart QR Code ordering backend running on port ${PORT}`);
});

// Graceful shutdown handling
const gracefulShutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  
  // Close the server first (stops accepting new connections)
  server.close(() => {
    console.log('HTTP server closed.');
  });

  try {
    // Disconnect Prisma Client
    await prisma.$disconnect();
    console.log('Prisma Client disconnected.');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
