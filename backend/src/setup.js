// ============================================================
// LMS BML — Production Setup Script
// Creates database, tables, and the Master Admin account
// Run once on the server: node src/setup.js
// ============================================================

const bcrypt = require('bcryptjs');
require('dotenv').config();
const { migrate } = require('./migrate');
const pool = require('./config/db');
const { isStrongPassword } = require('./config/authPolicy');

async function setup() {
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in production');
    }
    if (!isStrongPassword(process.env.ADMIN_PASSWORD)) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters and include lowercase, uppercase, a number, and a symbol');
    }
  }

  console.log('\n🔧 LMS BML — Production Setup\n');

  const dbName = process.env.DB_NAME || 'lms_bml';
  console.log(`📦 Connecting to database: ${dbName}`);
  await pool.query('SELECT 1');
  console.log('📋 Running database migrations...');
  await migrate();

  // Create Master Admin account
  console.log('👤 Creating Master Admin account...');
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running setup');
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (existing.length === 0) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(adminPassword, salt);
    await pool.query(
      'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      ['Master Admin', adminEmail, hash, 'master_admin', 'approved']
    );
    console.log(`  ✅ Master Admin created: ${adminEmail}`);
  } else {
    console.log(`  ℹ Master Admin already exists: ${adminEmail}`);
  }

  // Ensure BML lab exists
  const [labs] = await pool.query('SELECT id FROM labs WHERE code = ?', ['BML']);
  if (labs.length === 0) {
    await pool.query(
      "INSERT INTO labs (code, name, location, description) VALUES (?, ?, ?, ?)",
      ['BML', 'Building Material Laboratory', 'Department of Civil Engineering, University of Sri Jayewardenepura',
       'Laboratory for concrete technology, material testing, soil mechanics, aggregate testing and structural analysis']
    );
    console.log('  ✅ BML lab created');
  }

  await pool.end();

  console.log('\n✅ Setup complete!\n');
  console.log('=================================');
  console.log('  Master Admin Login:');
  console.log(`  Email:    ${adminEmail}`);
  console.log('  Password: [read from deployment secrets]');
  console.log('=================================\n');
}

setup().catch(err => {
  console.error('❌ Setup failed:', err.message);
  pool.end().finally(() => process.exit(1));
});
