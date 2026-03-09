import Database from "better-sqlite3";

export function listResources(db: Database.Database, filters?: { type?: string }) {
  let sql = "SELECT * FROM resources WHERE 1=1";
  const params: unknown[] = [];

  if (filters?.type) {
    sql += " AND type = ?";
    params.push(filters.type);
  }

  sql += " ORDER BY title ASC";
  return db.prepare(sql).all(...params);
}

export function getResource(db: Database.Database, id: number) {
  const resource = db.prepare("SELECT * FROM resources WHERE id = ?").get(id);
  if (!resource) return null;

  const links = db.prepare("SELECT * FROM resource_links WHERE resource_id = ?").all(id);

  // Resolve linked entities
  const linkedProjects = db.prepare(`
    SELECT p.id, p.name FROM projects p
    JOIN resource_links rl ON p.id = rl.entity_id AND rl.entity_type = 'project'
    WHERE rl.resource_id = ?
  `).all(id);

  const linkedProcesses = db.prepare(`
    SELECT pr.id, pr.name FROM processes pr
    JOIN resource_links rl ON pr.id = rl.entity_id AND rl.entity_type = 'process'
    WHERE rl.resource_id = ?
  `).all(id);

  const linkedActivities = db.prepare(`
    SELECT a.id, a.name FROM activities a
    JOIN resource_links rl ON a.id = rl.entity_id AND rl.entity_type = 'activity'
    WHERE rl.resource_id = ?
  `).all(id);

  return {
    ...(resource as Record<string, unknown>),
    links,
    linked_projects: linkedProjects,
    linked_processes: linkedProcesses,
    linked_activities: linkedActivities,
  };
}

export function createResource(db: Database.Database, data: {
  title: string; type: string;
  description?: string | null; content?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO resources (title, type, description, content)
    VALUES (@title, @type, @description, @content)
  `).run({
    title: data.title,
    type: data.type,
    description: data.description ?? null,
    content: data.content ?? null,
  });
  return getResource(db, Number(result.lastInsertRowid));
}

export function updateResource(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) =>
    k !== "id" && k !== "created_at" && k !== "links" &&
    k !== "linked_projects" && k !== "linked_processes" && k !== "linked_activities"
  );
  if (fields.length === 0) return getResource(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE resources SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getResource(db, id);
}

export function deleteResource(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM resources WHERE id = ?").run(id);
}

export function setResourceLinks(db: Database.Database, resourceId: number, links: { entity_type: string; entity_id: number }[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM resource_links WHERE resource_id = ?").run(resourceId);
    const insert = db.prepare("INSERT INTO resource_links (resource_id, entity_type, entity_id) VALUES (?, ?, ?)");
    for (const link of links) {
      insert.run(resourceId, link.entity_type, link.entity_id);
    }
  })();
}
