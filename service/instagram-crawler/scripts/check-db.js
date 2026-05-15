const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    const res = await client.query('SELECT count(*) FROM shop_products WHERE shop_id = 1778600000001');
    console.log('Total products for shop 1778600000001:', res.rows[0].count);
    
    const res2 = await client.query('SELECT id, status, name FROM shop_products ORDER BY created_at DESC LIMIT 5');
    console.log('Latest 5 products:', res2.rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
