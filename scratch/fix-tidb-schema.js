const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load .env.local
const envPath = path.join(__dirname, '../.env.local');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

Object.keys(envConfig).forEach(k => {
  process.env[k] = envConfig[k];
});

async function fixSchema() {
  const sslConfig = process.env.DB_CA_PATH 
    ? { 
        ca: fs.readFileSync(path.join(__dirname, '../', process.env.DB_CA_PATH)),
        rejectUnauthorized: true 
      }
    : undefined;

  const config = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '4000'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: sslConfig,
    multipleStatements: true,
    connectTimeout: 60000
  };

  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log(`Connected to TiDB Cloud (${process.env.DB_NAME}).`);

    // Drops in order (reverse dependency)
    const tablesToDrop = [
        'subscriptions', 'api_keys', 'audit_logs', 'sessions', 
        'post_likes', 'post_tags', 'post_images', 'posts', 
        'payments', 'order_items', 'orders', 'products', 'users'
    ];

    console.log('Cleaning up existing tables...');
    for (const table of tablesToDrop) {
        await connection.query(`DROP TABLE IF EXISTS \`${table}\``);
    }

    // Read schema.sql
    let schemaSql = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8');

    // Comment out or remove DB specific lines
    schemaSql = schemaSql.replace(/CREATE DATABASE IF NOT EXISTS `suidhagha`[^;]*;/gi, '-- Removed DB Create');
    schemaSql = schemaSql.replace(/USE `suidhagha`;/gi, `-- Using ${process.env.DB_NAME} instead`);

    console.log('Applying full schema.sql (Multiple Statements mode)...');
    
    // Execute the whole block
    await connection.query(schemaSql);

    console.log('\n✅ TiDB Schema fixed successfully with Primary Keys and Auto-Increment!');

    // Final verification
    const [cols] = await connection.query('DESCRIBE products');
    console.log('\nProducts Table Structure (First 3 cols):');
    console.table(cols.slice(0, 3));

  } catch (err) {
    console.error('\n❌ SCHEMA FIX FAILED:');
    console.error(err);
  } finally {
    if (connection) await connection.end();
  }
}

fixSchema();
