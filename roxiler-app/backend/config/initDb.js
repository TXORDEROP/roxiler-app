// Run with: npm run initdb
// Creates the database/tables from schema.sql and seeds a default admin user.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await connection.query(schema);
  console.log('Schema applied.');

  await connection.query(`USE ${process.env.DB_NAME || 'roxiler_ratings'}`);

  const [existing] = await connection.query('SELECT id FROM users WHERE role = "admin" LIMIT 1');
  if (existing.length === 0) {
    const hashed = await bcrypt.hash('Admin@1234', 10);
    await connection.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      ['System Administrator Account', 'admin@roxiler.com', hashed, 'HQ Office Address', 'admin']
    );
    console.log('Seeded default admin -> email: admin@roxiler.com  password: Admin@1234');
  } else {
    console.log('Admin already exists, skipping seed.');
  }

  await connection.end();
  console.log('Done.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
