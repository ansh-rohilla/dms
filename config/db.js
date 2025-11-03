// config/db.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = Number(process.env.DB_PORT || 3306);
const dbUser = process.env.DB_USER || 'root';
const dbPassword = (process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'Omega@8081');
const dbName = process.env.DB_NAME || 'logistics_db';

// Helpful startup log (no secrets)
console.log('[DB] Connecting to MySQL', {
  host: dbHost,
  port: dbPort,
  user: dbUser,
  database: dbName,
  hasPassword: Boolean(dbPassword && String(dbPassword).length > 0)
});

export const pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: dbUser,
  password: dbPassword,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
    