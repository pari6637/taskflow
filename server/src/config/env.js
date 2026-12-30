import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) => {
  const defaults = ['http://localhost:5173'];
  const configured = raw
    ? raw
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : [];

  const vercelOrigins = [];
  if (process.env.VERCEL_URL) {
    vercelOrigins.push(`https://${process.env.VERCEL_URL.replace(/^https?:\/\//, '')}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    vercelOrigins.push(
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/^https?:\/\//, '')}`
    );
  }

  return [...new Set([...defaults, ...configured, ...vercelOrigins])];
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: parseOrigins(process.env.CLIENT_URL),
};

export const validateEnv = () => {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGO_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and configure your MongoDB Atlas URI and JWT secret.'
    );
  }
};
