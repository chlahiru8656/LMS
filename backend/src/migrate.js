const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = require('./config/db');

async function ensureMigrationTable(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function migrate({ statusOnly = false } = {}) {
  const connection = await pool.getConnection();
  try {
    await ensureMigrationTable(connection);
    const migrationsDir = path.join(__dirname, 'migrations');
    const names = fs.readdirSync(migrationsDir)
      .filter(name => name.endsWith('.js'))
      .sort();

    const [appliedRows] = await connection.query(
      'SELECT name FROM schema_migrations'
    );
    const applied = new Set(appliedRows.map(row => row.name));

    if (statusOnly) {
      for (const name of names) {
        console.log(`${applied.has(name) ? 'applied' : 'pending'}  ${name}`);
      }
      return;
    }

    for (const name of names) {
      if (applied.has(name)) continue;

      const migration = require(path.join(migrationsDir, name));
      await connection.beginTransaction();
      try {
        await migration.up(connection);
        await connection.query(
          'INSERT INTO schema_migrations (name) VALUES (?)',
          [name]
        );
        await connection.commit();
        console.log(`Applied ${name}`);
      } catch (error) {
        await connection.rollback();
        throw error;
      }
    }
  } finally {
    connection.release();
  }
}

if (require.main === module) {
  migrate({ statusOnly: process.argv.includes('--status') })
    .then(() => pool.end())
    .catch(error => {
      console.error('Migration failed:', error.message);
      process.exitCode = 1;
    });
}

module.exports = { migrate };
