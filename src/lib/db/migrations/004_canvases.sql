-- 004: Canvas tables for visual relationship mapping
-- Canvases contain nodes (entities), edges (connections), and frames (grouping)

CREATE TABLE IF NOT EXISTS canvases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS canvas_nodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  canvas_id INTEGER NOT NULL REFERENCES canvases(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('project', 'team_member', 'client', 'process', 'activity', 'resource', 'meeting_note', 'note')),
  entity_id INTEGER, -- NULL for sticky notes / text nodes
  position_x REAL NOT NULL DEFAULT 0,
  position_y REAL NOT NULL DEFAULT 0,
  width REAL NOT NULL DEFAULT 200,
  height REAL NOT NULL DEFAULT 100,
  node_data TEXT, -- JSON for extra config (color, collapsed, label, etc.)
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS canvas_edges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  canvas_id INTEGER NOT NULL REFERENCES canvases(id) ON DELETE CASCADE,
  source_node_id INTEGER NOT NULL REFERENCES canvas_nodes(id) ON DELETE CASCADE,
  target_node_id INTEGER NOT NULL REFERENCES canvas_nodes(id) ON DELETE CASCADE,
  edge_type TEXT NOT NULL DEFAULT 'manual' CHECK (edge_type IN ('relationship', 'manual')),
  label TEXT,
  style TEXT, -- JSON for visual styling
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS canvas_frames (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  canvas_id INTEGER NOT NULL REFERENCES canvases(id) ON DELETE CASCADE,
  label TEXT,
  position_x REAL NOT NULL DEFAULT 0,
  position_y REAL NOT NULL DEFAULT 0,
  width REAL NOT NULL DEFAULT 400,
  height REAL NOT NULL DEFAULT 300,
  color TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_canvas_nodes_canvas ON canvas_nodes(canvas_id);
CREATE INDEX IF NOT EXISTS idx_canvas_nodes_entity ON canvas_nodes(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_canvas_edges_canvas ON canvas_edges(canvas_id);
CREATE INDEX IF NOT EXISTS idx_canvas_edges_source ON canvas_edges(source_node_id);
CREATE INDEX IF NOT EXISTS idx_canvas_edges_target ON canvas_edges(target_node_id);
CREATE INDEX IF NOT EXISTS idx_canvas_frames_canvas ON canvas_frames(canvas_id);
