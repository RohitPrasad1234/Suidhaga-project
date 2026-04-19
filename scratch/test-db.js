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

async function testConnection() {
  console.log('--- TiDB Cloud Connection Test ---');
  console.log('Host:', process.env.DB_HOST);
  console.log('User:', process.env.DB_USER);
  console.log('DB:', process.env.DB_NAME);
  console.log('Port:', process.env.DB_PORT);
  console.log('CA Path:', process.env.DB_CA_PATH);

  const sslConfig = process.env.DB_CA_PATH 
    ? { 
        ca: fs.readFileSync(path.join(__dirname, '../', process.env.DB_CA_PATH)),
        rejectUnauthorized: true 
      }
    : undefined;

  const config = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: sslConfig,
    connectTimeout: 60000,
  };

  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log('\n✅ Successfully connected to TiDB Cloud!');
    
    const [rows] = await connection.execute('SELECT DATABASE(), USER(), VERSION()');
    console.log('Session Info:', rows[0]);
    
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\nTables in database:', tables.map(t => Object.values(t)[0]));

  } catch (err) {
    console.error('\n❌ Connection Failed:');
    console.error(err);
  } finally {
    if (connection) await connection.end();
  }
}

testConnection();
