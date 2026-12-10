async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      actor_id INT NULL,
      action VARCHAR(100) NOT NULL,
      entity_type VARCHAR(100) NOT NULL,
      entity_id VARCHAR(100) NULL,
      metadata JSON NULL,
      ip_address VARCHAR(45) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_audit_actor (actor_id),
      INDEX idx_audit_entity (entity_type, entity_id),
      INDEX idx_audit_created (created_at),
      FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  await connection.query('CREATE INDEX idx_users_status ON users(status)');
  await connection.query('CREATE INDEX idx_users_role_status ON users(role, status)');
  await connection.query('CREATE INDEX idx_booking_date_status ON booking_requests(booking_date, status)');
  await connection.query('CREATE INDEX idx_booking_lab_slot ON booking_requests(lab_id, booking_date, start_time, end_time)');
  await connection.query('CREATE INDEX idx_equipment_status ON equipment(status, approval_status)');
  await connection.query('CREATE INDEX idx_consumables_stock ON consumables(current_stock, min_threshold)');
  await connection.query('CREATE INDEX idx_cleaning_scheduled ON cleaning_logs(scheduled_date, status)');

  await connection.query(`
    ALTER TABLE consumables
    ADD CONSTRAINT chk_consumables_stock CHECK (current_stock >= 0),
    ADD CONSTRAINT chk_consumables_threshold CHECK (min_threshold >= 0)
  `);
  await connection.query(`
    ALTER TABLE booking_requests
    ADD CONSTRAINT chk_booking_time CHECK (end_time > start_time)
  `);
  await connection.query(`
    ALTER TABLE usage_logs
    ADD CONSTRAINT chk_usage_quantity CHECK (quantity_used > 0)
  `);
  await connection.query(`
    ALTER TABLE replenishments
    ADD CONSTRAINT chk_replenishment_quantity CHECK (quantity_added > 0)
  `);
  await connection.query(`
    ALTER TABLE practical_equipment
    ADD CONSTRAINT chk_practical_equipment_quantity CHECK (quantity_needed > 0)
  `);
  await connection.query(`
    ALTER TABLE practical_materials
    ADD CONSTRAINT chk_practical_material_quantity CHECK (quantity_needed > 0)
  `);
}

async function down(connection) {
  await connection.query('ALTER TABLE practical_materials DROP CONSTRAINT chk_practical_material_quantity');
  await connection.query('ALTER TABLE practical_equipment DROP CONSTRAINT chk_practical_equipment_quantity');
  await connection.query('ALTER TABLE replenishments DROP CONSTRAINT chk_replenishment_quantity');
  await connection.query('ALTER TABLE usage_logs DROP CONSTRAINT chk_usage_quantity');
  await connection.query('ALTER TABLE booking_requests DROP CONSTRAINT chk_booking_time');
  await connection.query('ALTER TABLE consumables DROP CONSTRAINT chk_consumables_stock');
  await connection.query('ALTER TABLE consumables DROP CONSTRAINT chk_consumables_threshold');
  await connection.query('DROP TABLE IF EXISTS audit_logs');
}

module.exports = { up, down };
