/**
 * MySQL Connection Pool for Sui Dhaga
 * Uses mysql2/promise with connection pooling optimized for Next.js hot-reload.
 */
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

// Cache the pool in globalThis to survive Next.js hot-reloads in development
const globalForDb = globalThis as unknown as {
    mysqlPool: mysql.Pool | undefined;
};

// SSL configuration for TiDB Cloud
const caPath = process.env.DB_CA_PATH 
    ? path.resolve(process.cwd(), process.env.DB_CA_PATH)
    : undefined;

if (caPath && !fs.existsSync(caPath)) {
    console.error(`❌ DATABASE ERROR: CA file not found at ${caPath}`);
}

const sslConfig = caPath && fs.existsSync(caPath)
    ? { 
        ca: fs.readFileSync(caPath),
        rejectUnauthorized: true 
      }
    : undefined;

const pool: mysql.Pool =
    globalForDb.mysqlPool ??
    mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'suidhagha',
        ssl: sslConfig,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000, // 10 seconds
        connectTimeout: 60000, // 60 seconds for remote connections
    });

if (process.env.NODE_ENV !== 'production') {
    globalForDb.mysqlPool = pool;
}

export default pool;
