import Database from "better-sqlite3";

export function listClients(db: Database.Database, filters?: { industry?: string }) {
  let sql = `
    SELECT c.*, tm.name as relationship_owner_name
    FROM clients c
    LEFT JOIN team_members tm ON c.relationship_owner_id = tm.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (filters?.industry) {
    sql += " AND c.industry = ?";
    params.push(filters.industry);
  }

  sql += " ORDER BY c.name ASC";
  return db.prepare(sql).all(...params);
}

export function getClient(db: Database.Database, id: number) {
  return db.prepare(`
    SELECT c.*, tm.name as relationship_owner_name
    FROM clients c
    LEFT JOIN team_members tm ON c.relationship_owner_id = tm.id
    WHERE c.id = ?
  `).get(id);
}

export function createClient(db: Database.Database, data: {
  name: string; industry?: string | null; primary_contact?: string | null;
  relationship_owner_id?: number | null; notes?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO clients (name, industry, primary_contact, relationship_owner_id, notes)
    VALUES (@name, @industry, @primary_contact, @relationship_owner_id, @notes)
  `).run({
    name: data.name,
    industry: data.industry ?? null,
    primary_contact: data.primary_contact ?? null,
    relationship_owner_id: data.relationship_owner_id ?? null,
    notes: data.notes ?? null,
  });
  return getClient(db, Number(result.lastInsertRowid));
}

export function updateClient(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at");
  if (fields.length === 0) return getClient(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE clients SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getClient(db, id);
}

export function deleteClient(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM clients WHERE id = ?").run(id);
}
