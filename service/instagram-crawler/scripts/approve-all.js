const { Client } = require('pg');
require('dotenv').config();

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  await client.connect();

  try {
    const res = await client.query("UPDATE shop_products SET status = 'APPROVED' WHERE status = 'PENDING'");
    console.log(`Successfully approved ${res.rowCount} products.`);
  } catch (e) {
    console.error('Error updating products:', e.message);
  }

  await client.end();
}

main().catch(console.error);
