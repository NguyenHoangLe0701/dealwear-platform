const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to Database');
    await client.query('ALTER TABLE shop_products ALTER COLUMN image_url TYPE TEXT;');
    console.log('Successfully altered image_url column to TEXT!');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
