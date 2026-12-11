import { pool, testConnection } from './config/db.js';

await testConnection();
const [rows] = await pool.query('SELECT id, name, price FROM products LIMIT 3');
console.log(rows);
await pool.end();