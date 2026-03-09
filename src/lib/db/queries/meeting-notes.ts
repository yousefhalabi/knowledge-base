import Database from "better-sqlite3";

export function listMeetingNotes(db: Database.Database, filters?: { project_id?: number }) {
  let sql = `
    SELECT m.*, p.name as project_name
    FROM meeting_notes m
    LEFT JOIN projects p ON m.project_id = p.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  if (filters?.project_id) {
    sql += " AND m.project_id = ?";
    params.push(filters.project_id);
  }

  sql += " ORDER BY m.date DESC";
  return db.prepare(sql).all(...params);
}

export function getMeetingNote(db: Database.Database, id: number) {
  const meeting = db.prepare(`
    SELECT m.*, p.name as project_name
    FROM meeting_notes m
    LEFT JOIN projects p ON m.project_id = p.id
    WHERE m.id = ?
  `).get(id);

  if (!meeting) return null;

  const attendees = db.prepare(`
    SELECT tm.* FROM team_members tm
    JOIN meeting_attendees ma ON tm.id = ma.team_member_id
    WHERE ma.meeting_id = ?
    ORDER BY tm.name
  `).all(id);

  return { ...(meeting as Record<string, unknown>), attendees };
}

export function createMeetingNote(db: Database.Database, data: {
  title: string; date: string; project_id?: number | null;
  notes?: string | null; decisions?: string | null; action_items?: string | null;
}) {
  const result = db.prepare(`
    INSERT INTO meeting_notes (title, date, project_id, notes, decisions, action_items)
    VALUES (@title, @date, @project_id, @notes, @decisions, @action_items)
  `).run({
    title: data.title,
    date: data.date,
    project_id: data.project_id ?? null,
    notes: data.notes ?? null,
    decisions: data.decisions ?? null,
    action_items: data.action_items ?? null,
  });
  return getMeetingNote(db, Number(result.lastInsertRowid));
}

export function updateMeetingNote(db: Database.Database, id: number, data: Record<string, unknown>) {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at" && k !== "attendees");
  if (fields.length === 0) return getMeetingNote(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE meeting_notes SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getMeetingNote(db, id);
}

export function deleteMeetingNote(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM meeting_notes WHERE id = ?").run(id);
}

export function setMeetingAttendees(db: Database.Database, meetingId: number, teamMemberIds: number[]) {
  db.transaction(() => {
    db.prepare("DELETE FROM meeting_attendees WHERE meeting_id = ?").run(meetingId);
    const insert = db.prepare("INSERT INTO meeting_attendees (meeting_id, team_member_id) VALUES (?, ?)");
    for (const tid of teamMemberIds) {
      insert.run(meetingId, tid);
    }
  })();
}
