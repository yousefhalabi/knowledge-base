import type Database from "better-sqlite3";

export interface Attachment {
  id: number;
  entity_type: string;
  entity_id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  path: string;
  created_at: string;
}

export function listAttachments(
  db: Database.Database,
  entityType: string,
  entityId: number
): Attachment[] {
  return db
    .prepare(
      "SELECT * FROM attachments WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC"
    )
    .all(entityType, entityId) as Attachment[];
}

export function getAttachment(
  db: Database.Database,
  id: number
): Attachment | undefined {
  return db
    .prepare("SELECT * FROM attachments WHERE id = ?")
    .get(id) as Attachment | undefined;
}

export function createAttachment(
  db: Database.Database,
  data: {
    entity_type: string;
    entity_id: number;
    filename: string;
    original_name: string;
    mime_type: string;
    size: number;
    path: string;
  }
): Attachment {
  const result = db
    .prepare(
      `INSERT INTO attachments (entity_type, entity_id, filename, original_name, mime_type, size, path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.entity_type,
      data.entity_id,
      data.filename,
      data.original_name,
      data.mime_type,
      data.size,
      data.path
    );

  return db
    .prepare("SELECT * FROM attachments WHERE id = ?")
    .get(result.lastInsertRowid) as Attachment;
}

export function deleteAttachment(
  db: Database.Database,
  id: number
): void {
  db.prepare("DELETE FROM attachments WHERE id = ?").run(id);
}
