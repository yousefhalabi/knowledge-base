import Database from "better-sqlite3";

export function listActivities(db: Database.Database, filters?: { category?: string }) {
  let sql = "SELECT * FROM activities WHERE 1=1";
  const params: unknown[] = [];

  if (filters?.category) {
    sql += " AND category = ?";
    params.push(filters.category);
  }

  sql += " ORDER BY name ASC";
  return db.prepare(sql).all(...params);
}

export function getActivity(db: Database.Database, id: number) {
  const activity = db.prepare("SELECT * FROM activities WHERE id = ?").get(id);
  if (!activity) return null;

  const projects = db.prepare(`
    SELECT p.* FROM projects p
    JOIN activity_project ap ON p.id = ap.project_id
    WHERE ap.activity_id = ?
    ORDER BY p.name
  `).all(id);

  const processes = db.prepare(`
    SELECT pr.* FROM processes pr
    JOIN activity_process ap ON pr.id = ap.process_id
    WHERE ap.activity_id = ?
    ORDER BY pr.name
  `).all(id);

  return { ...(activity as Record<string, unknown>), projects, processes };
}

export function createActivity(db: Database.Database, data: {
  name: string; category: string;
  description?: string | null; methodology?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO activities (name, category, description, methodology)
    VALUES (@name, @category, @description, @methodology)
  `).run({
    name: data.name,
    category: data.category,
    description: data.description ?? null,
    methodology: data.methodology ?? null,
  });
  return getActivity(db, Number(result.lastInsertRowid));
}

export function updateActivity(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at" && k !== "projects" && k !== "processes");
  if (fields.length === 0) return getActivity(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE activities SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getActivity(db, id);
}

export function deleteActivity(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM activities WHERE id = ?").run(id);
}

// Relationship management
export function setActivityProjects(db: Database.Database, activityId: number, projectIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM activity_project WHERE activity_id = ?").run(activityId);
    const insert = db.prepare("INSERT INTO activity_project (activity_id, project_id) VALUES (?, ?)");
    for (const pid of projectIds) {
      insert.run(activityId, pid);
    }
  })();
}

export function setActivityProcesses(db: Database.Database, activityId: number, processIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM activity_process WHERE activity_id = ?").run(activityId);
    const insert = db.prepare("INSERT INTO activity_process (activity_id, process_id) VALUES (?, ?)");
    for (const pid of processIds) {
      insert.run(activityId, pid);
    }
  })();
}
