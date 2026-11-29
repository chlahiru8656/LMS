// ============================================================
// LMS BML — Production Setup Script
// Creates database, tables, and the Master Admin account
// Run once on the server: node src/setup.js
// ============================================================

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
  console.log('\n🔧 LMS BML — Production Setup\n');

  // Connect without database first
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  // Create database
  const dbName = process.env.DB_NAME || 'lms_bml';
  console.log(`📦 Creating database: ${dbName}`);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.query(`USE \`${dbName}\``);

  // Run schema
  console.log('📋 Creating tables...');
  const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
  let schema = fs.readFileSync(schemaPath, 'utf8');

  // Remove CREATE DATABASE and USE statements (we already did that)
  schema = schema.replace(/CREATE DATABASE.*?;\n/gi, '');
  schema = schema.replace(/USE.*?;\n/gi, '');

  // Split by semicolons and run each statement
  const statements = schema.split(';').filter(s => s.trim().length > 0);
  for (const stmt of statements) {
    try {
      await connection.query(stmt);
    } catch (err) {
      // Skip if table/entry already exists
      if (err.code !== 'ER_TABLE_EXISTS_ERROR' && err.code !== 'ER_DUP_ENTRY') {
        console.warn(`  ⚠ Warning: ${err.message}`);
      }
    }
  }

  // Create Master Admin account
  console.log('👤 Creating Master Admin account...');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lms.usjp.ac.lk';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (existing.length === 0) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(adminPassword, salt);
    await connection.query(
      'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      ['Master Admin', adminEmail, hash, 'master_admin', 'approved']
    );
    console.log(`  ✅ Master Admin created: ${adminEmail}`);
  } else {
    console.log(`  ℹ Master Admin already exists: ${adminEmail}`);
  }

  // Ensure BML lab exists
  const [labs] = await connection.query('SELECT id FROM labs WHERE code = ?', ['BML']);
  if (labs.length === 0) {
    await connection.query(
      "INSERT INTO labs (code, name, location, description) VALUES (?, ?, ?, ?)",
      ['BML', 'Building Material Laboratory', 'Department of Civil Engineering, University of Sri Jayewardenepura',
       'Laboratory for concrete technology, material testing, soil mechanics, aggregate testing and structural analysis']
    );
    console.log('  ✅ BML lab created');
  }

  await connection.end();

  console.log('\n✅ Setup complete!\n');
  console.log('=================================');
  console.log('  Master Admin Login:');
  console.log(`  Email:    ${adminEmail}`);
  console.log(`  Password: ${adminPassword}`);
  console.log('  ⚠ Change this password after first login!');
  console.log('=================================\n');
  console.log('Start the server with: node src/app.js\n');
}

setup().catch(err => {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
});
