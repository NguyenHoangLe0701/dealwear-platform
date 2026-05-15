const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    
    // Check if column exists first
    const checkRes = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='shop_products' AND column_name='gallery'
    `);
    
    if (checkRes.rows.length === 0) {
      console.log('Adding gallery column...');
      await client.query('ALTER TABLE shop_products ADD COLUMN gallery TEXT');
      console.log('Column gallery added successfully.');
    } else {
      console.log('Column gallery already exists.');
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
