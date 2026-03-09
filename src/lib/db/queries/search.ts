import Database from "better-sqlite3";

interface FtsResult {
  entity_type: string;
  entity_id: number;
  title: string;
  snippet: string;
  rank: number;
}

export function searchAll(db: Database.Database, query: string, limit = 20): FtsResult[] {
  if (!query.trim()) return [];

  // Escape and prepare the FTS5 query - append * for prefix matching
  const ftsQuery = query
    .replace(/['"]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => `"${term}"*`)
    .join(" ");

  if (!ftsQuery) return [];

  const results: FtsResult[] = [];

  // Search each FTS table
  const searches: { table: string; entityType: string; titleCol: string; snippetCol: string }[] = [
    { table: "fts_team_members", entityType: "team_member", titleCol: "name", snippetCol: "bio" },
    { table: "fts_clients", entityType: "client", titleCol: "name", snippetCol: "notes" },
    { table: "fts_projects", entityType: "project", titleCol: "name", snippetCol: "description" },
    { table: "fts_processes", entityType: "process", titleCol: "name", snippetCol: "description" },
    { table: "fts_activities", entityType: "activity", titleCol: "name", snippetCol: "description" },
    { table: "fts_resources", entityType: "resource", titleCol: "title", snippetCol: "description" },
    { table: "fts_meeting_notes", entityType: "meeting_note", titleCol: "title", snippetCol: "notes" },
  ];

  for (const s of searches) {
    try {
      const rows = db.prepare(`
        SELECT rowid, ${s.titleCol}, snippet(${s.table}, ${s.snippetCol === s.titleCol ? 0 : 1}, '<mark>', '</mark>', '...', 40) as snippet, rank
        FROM ${s.table}
        WHERE ${s.table} MATCH ?
        ORDER BY rank
        LIMIT ?
      `).all(ftsQuery, limit) as { rowid: number; snippet: string; rank: number }[];

      for (const row of rows) {
        results.push({
          entity_type: s.entityType,
          entity_id: row.rowid,
          title: (row as Record<string, unknown>)[s.titleCol] as string,
          snippet: row.snippet || "",
          rank: row.rank,
        });
      }
    } catch {
      // Skip tables that fail (e.g., if query syntax is invalid for that table)
    }
  }

  // Sort by rank (lower = better match in FTS5) and limit
  results.sort((a, b) => a.rank - b.rank);
  return results.slice(0, limit);
}
