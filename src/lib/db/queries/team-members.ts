import Database from "better-sqlite3";

export function listTeamMembers(db: Database.Database, filters?: { department?: string; availability?: string }) {
  let sql = "SELECT * FROM team_members WHERE 1=1";
  const params: unknown[] = [];

  if (filters?.department) {
    sql += " AND department = ?";
    params.push(filters.department);
  }
  if (filters?.availability) {
    sql += " AND availability = ?";
    params.push(filters.availability);
  }

  sql += " ORDER BY name ASC";
  return db.prepare(sql).all(...params);
}

export function getTeamMember(db: Database.Database, id: number) {
  return db.prepare("SELECT * FROM team_members WHERE id = ?").get(id);
}

export function createTeamMember(db: Database.Database, data: {
  name: string; role: string; department: string;
  skills?: string | null; bio?: string | null; contact?: string | null; availability?: string;
}) {
  const result = db.prepare(`
    INSERT INTO team_members (name, role, department, skills, bio, contact, availability)
    VALUES (@name, @role, @department, @skills, @bio, @contact, @availability)
  `).run({
    name: data.name,
    role: data.role,
    department: data.department,
    skills: data.skills ?? null,
    bio: data.bio ?? null,
    contact: data.contact ?? null,
    availability: data.availability ?? "Available",
  });
  return db.prepare("SELECT * FROM team_members WHERE id = ?").get(result.lastInsertRowid);
}

export function updateTeamMember(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at");
  if (fields.length === 0) return getTeamMember(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE team_members SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return db.prepare("SELECT * FROM team_members WHERE id = ?").get(id);
}

export function deleteTeamMember(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM team_members WHERE id = ?").run(id);
}
