// Connection to the mobile app's MySQL database (Hostinger). The website's own data stays in MongoDB.
import mysql from 'mysql2/promise';

export const appDbConfigured = () => Boolean(process.env.APP_DB_HOST && process.env.APP_DB_USER && process.env.APP_DB_NAME);

// One small pool, kept across hot reloads (the hosting plan allows 50 connections, shared with the live app)
export function appDb() {
  if (!globalThis.__appDbPool) {
    const pool = mysql.createPool({
      host: process.env.APP_DB_HOST,
      port: Number(process.env.APP_DB_PORT) || 3306,
      user: process.env.APP_DB_USER,
      password: process.env.APP_DB_PASS,
      database: process.env.APP_DB_NAME,
      charset: 'utf8mb4',
      connectTimeout: 10000,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 30000,
      enableKeepAlive: true,
    });
    // The server's default mode silently cuts text that is too long; strict mode rejects it instead
    pool.pool.on('connection', (connection) => {
      connection.query("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION'", (error) => {
        if (error) connection.destroy();
      });
    });
    globalThis.__appDbPool = pool;
  }
  return globalThis.__appDbPool;
}
