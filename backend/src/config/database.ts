import { Pool } from 'pg';
import Redis from 'ioredis';

// PostgreSQL connection
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/ai_hotspot_tracker',
  max: 20, // Maximum connection pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL connected');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL error:', err);
});

// Redis connection
export const redis = new Redis({
  host: 'localhost',
  port: 6379,
  maxRetriesPerRequest: 3,

});

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  console.error('❌ Redis error:', err);
});

export const closeConnections = async () => {
  await pool.end();
  await redis.quit();
};
