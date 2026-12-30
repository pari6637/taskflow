import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';

const startServer = async () => {
  try {
    validateEnv();
    await connectDB(env.mongoUri);

    const server = app.listen(env.port, () => {
      console.log(`[server] TaskFlow API running in ${env.nodeEnv} mode on port ${env.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await mongoose.connection.close();
        console.log('[server] Closed HTTP server and MongoDB connection.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[server] Startup failed:', err.message);
    process.exit(1);
  }
};

startServer();
