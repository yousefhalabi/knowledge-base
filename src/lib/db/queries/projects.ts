import Database from "better-sqlite3";

export function listProjects(db: Database.Database, filters?: { status?: string; client_id?: number }) {
  let sql = `
    SELECT p.*, c.name as client_name
    FROM projects p
    LEFT JOIN clients c ON p.client_id = c.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (filters?.status) {
    sql += " AND p.status = ?";
    params.push(filters.status);
  }
  if (filters?.client_id) {
    sql += " AND p.client_id = ?";
    params.push(filters.client_id);
  }

  sql += " ORDER BY p.updated_at DESC";
  return db.prepare(sql).all(...params);
}

export function getProject(db: Database.Database, id: number) {
  const project = db.prepare(`
    SELECT p.*, c.name as client_name
    FROM projects p
    LEFT JOIN clients c ON p.client_id = c.id
    WHERE p.id = ?
  `).get(id);

  if (!project) return null;

  const teamMembers = db.prepare(`
    SELECT tm.* FROM team_members tm
    JOIN project_team pt ON tm.id = pt.team_member_id
    WHERE pt.project_id = ?
    ORDER BY tm.name
  `).all(id);

  const processes = db.prepare(`
    SELECT pr.* FROM processes pr
    JOIN project_process pp ON pr.id = pp.process_id
    WHERE pp.project_id = ?
    ORDER BY pr.name
  `).all(id);

  return { ...(project as Record<string, unknown>), team_members: teamMembers, processes };
}

export function createProject(db: Database.Database, data: {
  name: string; client_id?: number | null; status?: string;
  start_date?: string | null; end_date?: string | null;
  description?: string | null; deliverables?: string | null;
  outcomes?: string | null; lessons_learned?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO projects (name, client_id, status, start_date, end_date, description, deliverables, outcomes, lessons_learned)
    VALUES (@name, @client_id, @status, @start_date, @end_date, @description, @deliverables, @outcomes, @lessons_learned)
  `).run({
    name: data.name,
    client_id: data.client_id ?? null,
    status: data.status ?? "Active",
    start_date: data.start_date ?? null,
    end_date: data.end_date ?? null,
    description: data.description ?? null,
    deliverables: data.deliverables ?? null,
    outcomes: data.outcomes ?? null,
    lessons_learned: data.lessons_learned ?? null,
  });
  return getProject(db, Number(result.lastInsertRowid));
}

export function updateProject(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at" && k !== "team_members" && k !== "processes");
  if (fields.length === 0) return getProject(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE projects SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getProject(db, id);
}

export function deleteProject(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM projects WHERE id = ?").run(id);
}

// Relationship management
export function addTeamMemberToProject(db: Database.Database, projectId: number, teamMemberId: number) {
  db.prepare("INSERT OR IGNORE INTO project_team (project_id, team_member_id) VALUES (?, ?)").run(projectId, teamMemberId);
}

export function removeTeamMemberFromProject(db: Database.Database, projectId: number, teamMemberId: number) {
  db.prepare("DELETE FROM project_team WHERE project_id = ? AND team_member_id = ?").run(projectId, teamMemberId);
}

export function setProjectTeamMembers(db: Database.Database, projectId: number, teamMemberIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM project_team WHERE project_id = ?").run(projectId);
    const insert = db.prepare("INSERT INTO project_team (project_id, team_member_id) VALUES (?, ?)");
    for (const tid of teamMemberIds) {
      insert.run(projectId, tid);
    }
  })();
}

export function addProcessToProject(db: Database.Database, projectId: number, processId: number) {
  db.prepare("INSERT OR IGNORE INTO project_process (project_id, process_id) VALUES (?, ?)").run(projectId, processId);
}

export function removeProcessFromProject(db: Database.Database, projectId: number, processId: number) {
  db.prepare("DELETE FROM project_process WHERE project_id = ? AND process_id = ?").run(projectId, processId);
}

export function setProjectProcesses(db: Database.Database, projectId: number, processIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM project_process WHERE project_id = ?").run(projectId);
    const insert = db.prepare("INSERT INTO project_process (project_id, process_id) VALUES (?, ?)");
    for (const pid of processIds) {
      insert.run(projectId, pid);
    }
  })();
}
