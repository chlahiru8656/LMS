async function recordAudit(pool, req, action, entityType, entityId, metadata = null) {
  await pool.query(
    `INSERT INTO audit_logs
     (actor_id, action, entity_type, entity_id, metadata, ip_address)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      req.user?.id || null,
      action,
      entityType,
      entityId == null ? null : String(entityId),
      metadata ? JSON.stringify(metadata) : null,
      req.ip || null
    ]
  );
}

module.exports = { recordAudit };
