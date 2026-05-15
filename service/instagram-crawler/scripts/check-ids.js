const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    
    const res = await client.query(`
      SELECT id, name 
      FROM shop_products 
      WHERE shop_id = 1778600000001
      LIMIT 5
    `);
    
    console.log(res.rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
