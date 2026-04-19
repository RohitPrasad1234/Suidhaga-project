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

async function inspectTable() {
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
  };

  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log('Connected to TiDB Cloud.\n');
    
    console.log('--- PRODUCTS TABLE STRUCTURE ---');
    const [columns] = await connection.execute('DESCRIBE products');
    console.table(columns);
    
    console.log('\n--- PRODUCTS DATA (LAST 5) ---');
    const [rows] = await connection.execute('SELECT id, name, price FROM products ORDER BY id DESC LIMIT 5');
    console.table(rows);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    if (connection) await connection.end();
  }
}

inspectTable();
