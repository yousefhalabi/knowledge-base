import Database from "better-sqlite3";

export interface InternalLink {
  id: number;
  source_type: string;
  source_id: number;
  source_field: string;
  target_type: string;
  target_id: number;
}

export interface BacklinkEntry {
  source_type: string;
  source_id: number;
  source_field: string;
  title: string;
}

// Replace all links from a given source entity + field with new ones
export function syncLinks(
  db: Database.Database,
  sourceType: string,
  sourceId: number,
  sourceField: string,
  links: { target_type: string; target_id: number }[]
) {
  db.transaction(() => {
    db.prepare(
      "DELETE FROM internal_links WHERE source_type = ? AND source_id = ? AND source_field = ?"
    ).run(sourceType, sourceId, sourceField);

    const insert = db.prepare(
      "INSERT OR IGNORE INTO internal_links (source_type, source_id, source_field, target_type, target_id) VALUES (?, ?, ?, ?, ?)"
    );
    for (const link of links) {
      insert.run(sourceType, sourceId, sourceField, link.target_type, link.target_id);
    }
  })();
}

// Get all backlinks pointing TO a given entity
export function getBacklinks(db: Database.Database, targetType: string, targetId: number): BacklinkEntry[] {
  // We need to resolve the title for each source entity dynamically
  const links = db.prepare(
    "SELECT source_type, source_id, source_field FROM internal_links WHERE target_type = ? AND target_id = ?"
  ).all(targetType, targetId) as { source_type: string; source_id: number; source_field: string }[];

  const results: BacklinkEntry[] = [];

  // Table name and title column mapping
  const tableMap: Record<string, { table: string; titleCol: string }> = {
    project: { table: "projects", titleCol: "name" },
    process: { table: "processes", titleCol: "name" },
    activity: { table: "activities", titleCol: "name" },
    resource: { table: "resources", titleCol: "title" },
    meeting_note: { table: "meeting_notes", titleCol: "title" },
    team_member: { table: "team_members", titleCol: "name" },
    client: { table: "clients", titleCol: "name" },
  };

  for (const link of links) {
    const mapping = tableMap[link.source_type];
    if (!mapping) continue;

    const row = db.prepare(
      `SELECT ${mapping.titleCol} as title FROM ${mapping.table} WHERE id = ?`
    ).get(link.source_id) as { title: string } | undefined;

    if (row) {
      results.push({
        source_type: link.source_type,
        source_id: link.source_id,
        source_field: link.source_field,
        title: row.title,
      });
    }
  }

  return results;
}

// Get all outgoing links from a given entity
export function getOutgoingLinks(db: Database.Database, sourceType: string, sourceId: number): InternalLink[] {
  return db.prepare(
    "SELECT * FROM internal_links WHERE source_type = ? AND source_id = ?"
  ).all(sourceType, sourceId) as InternalLink[];
}

// Search all linkable entities for the autocomplete dropdown
export function searchLinkableEntities(db: Database.Database, query: string, limit = 10) {
  if (!query.trim()) return [];

  const pattern = `%${query}%`;
  const results: { entity_type: string; entity_id: number; title: string; subtitle: string }[] = [];

  const searches: { entityType: string; sql: string }[] = [
    { entityType: "project", sql: "SELECT id, name as title, status as subtitle FROM projects WHERE name LIKE ? LIMIT ?" },
    { entityType: "process", sql: "SELECT id, name as title, category as subtitle FROM processes WHERE name LIKE ? LIMIT ?" },
    { entityType: "activity", sql: "SELECT id, name as title, category as subtitle FROM activities WHERE name LIKE ? LIMIT ?" },
    { entityType: "resource", sql: "SELECT id, title, type as subtitle FROM resources WHERE title LIKE ? LIMIT ?" },
    { entityType: "meeting_note", sql: "SELECT id, title, date as subtitle FROM meeting_notes WHERE title LIKE ? LIMIT ?" },
    { entityType: "team_member", sql: "SELECT id, name as title, role as subtitle FROM team_members WHERE name LIKE ? LIMIT ?" },
    { entityType: "client", sql: "SELECT id, name as title, industry as subtitle FROM clients WHERE name LIKE ? LIMIT ?" },
  ];

  for (const s of searches) {
    const rows = db.prepare(s.sql).all(pattern, limit) as { id: number; title: string; subtitle: string }[];
    for (const row of rows) {
      results.push({
        entity_type: s.entityType,
        entity_id: row.id,
        title: row.title,
        subtitle: row.subtitle || "",
      });
    }
  }

  return results.slice(0, limit);
}
