const { Client } = require('pg');
require('dotenv').config();

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  await client.connect();

  const queries = [
    { name: 'products (public)', sql: 'SELECT count(*) FROM public.products' },
    { name: 'shop_products (public)', sql: 'SELECT count(*) FROM public.shop_products' },
    { name: 'InstagramPost (instagram)', sql: 'SELECT count(*) FROM "instagram"."InstagramPost"' },
    { name: 'InstagramMedia (instagram)', sql: 'SELECT count(*) FROM "instagram"."InstagramMedia"' }
  ];

  for (const q of queries) {
    try {
      const res = await client.query(q.sql);
      console.log(`${q.name}: ${res.rows[0].count}`);
    } catch (e) {
      console.log(`${q.name}: Error - ${e.message}`);
    }
  }

  await client.end();
}

main().catch(console.error);
