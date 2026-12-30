import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';
import { env } from '../server/src/config/env.js';

export default async function handler(req, res) {
  try {
    if (!env.mongoUri) {
      return res.status(500).json({
        success: false,
        message: 'MONGO_URI environment variable is not configured on the server.',
      });
    }
    if (!env.jwtSecret) {
      return res.status(500).json({
        success: false,
        message: 'JWT_SECRET environment variable is not configured on the server.',
      });
    }

    await connectDB(env.mongoUri);
    return app(req, res);
  } catch (err) {
    console.error('[vercel-api] Error handling request:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to connect to database.',
    });
  }
}
