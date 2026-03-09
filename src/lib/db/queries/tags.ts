import Database from "better-sqlite3";

export function listTags(db: Database.Database) {
  return db.prepare("SELECT * FROM tags ORDER BY name ASC").all();
}

export function createTag(db: Database.Database, name: string) {
  const result = db.prepare("INSERT OR IGNORE INTO tags (name) VALUES (?)").run(name);
  if (result.changes === 0) {
    return db.prepare("SELECT * FROM tags WHERE name = ?").get(name);
  }
  return db.prepare("SELECT * FROM tags WHERE id = ?").get(result.lastInsertRowid);
}

export function deleteTag(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM tags WHERE id = ?").run(id);
}

export function renameTag(db: Database.Database, id: number, name: string) {
  db.prepare("UPDATE tags SET name = ? WHERE id = ?").run(name, id);
  return db.prepare("SELECT * FROM tags WHERE id = ?").get(id);
}

export function getEntityTags(db: Database.Database, entityType: string, entityId: number) {
  return db.prepare(`
    SELECT t.* FROM tags t
    JOIN entity_tags et ON t.id = et.tag_id
    WHERE et.entity_type = ? AND et.entity_id = ?
    ORDER BY t.name
  `).all(entityType, entityId);
}

export function setEntityTags(db: Database.Database, entityType: string, entityId: number, tagIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM entity_tags WHERE entity_type = ? AND entity_id = ?").run(entityType, entityId);
    const insert = db.prepare("INSERT INTO entity_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)");
    for (const tagId of tagIds) {
      insert.run(tagId, entityType, entityId);
    }
  })();
}

export function addEntityTag(db: Database.Database, entityType: string, entityId: number, tagId: number) {
  db.prepare("INSERT OR IGNORE INTO entity_tags (tag_id, entity_type, entity_id) VALUES (?, ?, ?)").run(tagId, entityType, entityId);
}

export function removeEntityTag(db: Database.Database, entityType: string, entityId: number, tagId: number) {
  db.prepare("DELETE FROM entity_tags WHERE tag_id = ? AND entity_type = ? AND entity_id = ?").run(tagId, entityType, entityId);
}

export function getEntitiesByTag(db: Database.Database, tagId: number, entityType?: string) {
  let sql = "SELECT * FROM entity_tags WHERE tag_id = ?";
  const params: unknown[] = [tagId];

  if (entityType) {
    sql += " AND entity_type = ?";
    params.push(entityType);
  }

  return db.prepare(sql).all(...params);
}
