import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const [email, password, name = "Shop Admin"] = process.argv.slice(2);

if (!email || !password) {
  console.log('Usage: node src/scripts/createAdmin.js <email> <password> ["Name"]');
  process.exit(1);
}

const hashed = await bcrypt.hash(password, 10);
const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);

if (rows.length) {
  await pool.query("UPDATE users SET role = 'admin', password = ? WHERE id = ?", [hashed, rows[0].id]);
  console.log(`Existing user ${email} is now an admin`);
} else {
  await pool.query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
    [name, email, hashed]
  );
  console.log(`Admin ${email} created`);
}

await pool.end();