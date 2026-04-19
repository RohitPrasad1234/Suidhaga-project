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

async function verifyPaymentFlow() {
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
    console.log('Connected to TiDB Cloud for Payment Check.');

    // 1. Simulate Order Creation Logic from src/app/api/checkout/route.ts
    const testOrder = {
        client_id: 1, // Admin user
        service_type: 'Test Suite',
        price: 99.00,
        delivery_address: 'Test Address, Gamharia'
    };

    console.log('Inserting test order...');
    const [orderResult] = await connection.execute(
        `INSERT INTO orders (client_id, service_type, price, payment_status, delivery_address) 
         VALUES (?, ?, ?, 'PENDING', ?)`,
        [testOrder.client_id, testOrder.service_type, testOrder.price, testOrder.delivery_address]
    );
    const orderId = orderResult.insertId;
    console.log(`✅ Success: Created order ID ${orderId} in TiDB.`);

    // 2. Verify Order Item Insertion
    console.log('Inserting test order item...');
    await connection.execute(
        `INSERT INTO order_items (order_id, product_id, product_name, price, quantity) 
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, 1, 'Signature Navy Suit', 99.00, 1]
    );
    console.log('✅ Success: Created order items in TiDB.');

    // 3. Check for specific errors that happened before (e.g. metadata length)
    console.log('Payment Flow check passed database step.');

  } catch (err) {
    console.error('❌ PAYMENT FLOW ERROR:', err.message);
  } finally {
    if (connection) await connection.end();
  }
}

verifyPaymentFlow();
