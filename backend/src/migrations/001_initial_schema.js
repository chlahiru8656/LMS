const fs = require('fs');
const path = require('path');

async function up(connection) {
  const schemaPath = path.join(__dirname, '..', '..', '..', 'database', 'schema.sql');
  let schema = fs.readFileSync(schemaPath, 'utf8');
  schema = schema.replace(/CREATE DATABASE[\s\S]*?;\s*/i, '');
  schema = schema.replace(/USE\s+[^;]+;\s*/i, '');

  const statements = schema
    .split(';')
    .map(statement => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await connection.query(statement);
  }
}

async function down(connection) {
  const tables = [
    'cleaning_logs',
    'cleaning_schedules',
    'replenishments',
    'usage_logs',
    'calibrations',
    'maintenance_logs',
    'booking_comments',
    'booking_students',
    'booking_requests',
    'practical_materials',
    'practical_equipment',
    'practicals',
    'course_enrollments',
    'courses',
    'semesters',
    'batches',
    'consumables',
    'equipment',
    'labs',
    'users'
  ];
  await connection.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const table of tables) {
    await connection.query(`DROP TABLE IF EXISTS \`${table}\``);
  }
  await connection.query('SET FOREIGN_KEY_CHECKS = 1');
}

module.exports = { up, down };
