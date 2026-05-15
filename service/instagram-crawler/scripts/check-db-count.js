const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    
    const res = await client.query(`
      SELECT count(*) as count 
      FROM shop_products 
      WHERE shop_id = 1778600000001
    `);
    
    console.log(`Total products for shop 1778600000001: ${res.rows[0].count}`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
