import Database from "better-sqlite3";

export function listProcesses(db: Database.Database, filters?: { category?: string }) {
  let sql = `
    SELECT p.*, tm.name as owner_name
    FROM processes p
    LEFT JOIN team_members tm ON p.owner_id = tm.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (filters?.category) {
    sql += " AND p.category = ?";
    params.push(filters.category);
  }

  sql += " ORDER BY p.name ASC";
  return db.prepare(sql).all(...params);
}

export function getProcess(db: Database.Database, id: number) {
  const process = db.prepare(`
    SELECT p.*, tm.name as owner_name
    FROM processes p
    LEFT JOIN team_members tm ON p.owner_id = tm.id
    WHERE p.id = ?
  `).get(id);

  if (!process) return null;

  const projects = db.prepare(`
    SELECT pr.* FROM projects pr
    JOIN project_process pp ON pr.id = pp.project_id
    WHERE pp.process_id = ?
    ORDER BY pr.name
  `).all(id);

  const activities = db.prepare(`
    SELECT a.* FROM activities a
    JOIN activity_process ap ON a.id = ap.activity_id
    WHERE ap.process_id = ?
    ORDER BY a.name
  `).all(id);

  return { ...(process as Record<string, unknown>), projects, activities };
}

export function createProcess(db: Database.Database, data: {
  name: string; category: string; description?: string | null;
  steps?: string | null; templates?: string | null; tools_used?: string | null;
  owner_id?: number | null; last_reviewed?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO processes (name, category, description, steps, templates, tools_used, owner_id, last_reviewed)
    VALUES (@name, @category, @description, @steps, @templates, @tools_used, @owner_id, @last_reviewed)
  `).run({
    name: data.name,
    category: data.category,
    description: data.description ?? null,
    steps: data.steps ?? null,
    templates: data.templates ?? null,
    tools_used: data.tools_used ?? null,
    owner_id: data.owner_id ?? null,
    last_reviewed: data.last_reviewed ?? null,
  });
  return getProcess(db, Number(result.lastInsertRowid));
}

export function updateProcess(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at" && k !== "projects" && k !== "activities");
  if (fields.length === 0) return getProcess(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE processes SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getProcess(db, id);
}

export function deleteProcess(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM processes WHERE id = ?").run(id);
}
