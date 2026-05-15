const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    await client.connect();
    
    console.log('Deleting ALL products for shop 1778600000001...');
    const res = await client.query(`
      DELETE FROM shop_products 
      WHERE shop_id = 1778600000001
    `);
    console.log(`Successfully deleted ${res.rowCount} products.`);

    console.log('Clearing Instagram crawler tables...');
    await client.query('TRUNCATE TABLE "instagram"."InstagramMedia" CASCADE');
    await client.query('TRUNCATE TABLE "instagram"."InstagramPost" CASCADE');
    console.log('Successfully cleared all crawler data.');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

run();
