import type Database from "better-sqlite3";

// ========================
// Types
// ========================

export interface Canvas {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CanvasNode {
  id: number;
  canvas_id: number;
  entity_type: string;
  entity_id: number | null;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  node_data: string | null;
  created_at: string;
}

export interface CanvasEdge {
  id: number;
  canvas_id: number;
  source_node_id: number;
  target_node_id: number;
  edge_type: string;
  label: string | null;
  style: string | null;
  created_at: string;
}

export interface CanvasFrame {
  id: number;
  canvas_id: number;
  label: string | null;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  color: string | null;
  created_at: string;
}

export interface CanvasWithContents extends Canvas {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  frames: CanvasFrame[];
}

// ========================
// Canvases CRUD
// ========================

export function listCanvases(db: Database.Database): Canvas[] {
  return db.prepare("SELECT * FROM canvases ORDER BY updated_at DESC").all() as Canvas[];
}

export function getCanvas(db: Database.Database, id: number): Canvas | null {
  return (db.prepare("SELECT * FROM canvases WHERE id = ?").get(id) as Canvas) ?? null;
}

export function createCanvas(db: Database.Database, data: { name: string; description?: string | null }): Canvas {
  const result = db.prepare(
    "INSERT INTO canvases (name, description) VALUES (@name, @description)"
  ).run({
    name: data.name,
    description: data.description ?? null,
  });
  return getCanvas(db, Number(result.lastInsertRowid))!;
}

export function updateCanvas(db: Database.Database, id: number, data: Record<string, unknown>): Canvas | null {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "created_at");
  if (fields.length === 0) return getCanvas(db, id);

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE canvases SET ${sets}, updated_at = datetime('now') WHERE id = @id`).run({ ...data, id });
  return getCanvas(db, id);
}

export function deleteCanvas(db: Database.Database, id: number) {
  return db.prepare("DELETE FROM canvases WHERE id = ?").run(id);
}

// ========================
// Canvas Nodes CRUD
// ========================

export function listCanvasNodes(db: Database.Database, canvasId: number): CanvasNode[] {
  return db.prepare("SELECT * FROM canvas_nodes WHERE canvas_id = ? ORDER BY created_at").all(canvasId) as CanvasNode[];
}

export function createCanvasNode(db: Database.Database, data: {
  canvas_id: number;
  entity_type: string;
  entity_id?: number | null;
  position_x?: number;
  position_y?: number;
  width?: number;
  height?: number;
  node_data?: string | null;
}): CanvasNode {
  const result = db.prepare(`
    INSERT INTO canvas_nodes (canvas_id, entity_type, entity_id, position_x, position_y, width, height, node_data)
    VALUES (@canvas_id, @entity_type, @entity_id, @position_x, @position_y, @width, @height, @node_data)
  `).run({
    canvas_id: data.canvas_id,
    entity_type: data.entity_type,
    entity_id: data.entity_id ?? null,
    position_x: data.position_x ?? 0,
    position_y: data.position_y ?? 0,
    width: data.width ?? 200,
    height: data.height ?? 100,
    node_data: data.node_data ?? null,
  });
  // Touch the parent canvas
  db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(data.canvas_id);
  return db.prepare("SELECT * FROM canvas_nodes WHERE id = ?").get(result.lastInsertRowid) as CanvasNode;
}

export function updateCanvasNode(db: Database.Database, id: number, data: Record<string, unknown>): CanvasNode | null {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "canvas_id" && k !== "created_at");
  if (fields.length === 0) {
    return db.prepare("SELECT * FROM canvas_nodes WHERE id = ?").get(id) as CanvasNode ?? null;
  }

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE canvas_nodes SET ${sets} WHERE id = @id`).run({ ...data, id });

  const node = db.prepare("SELECT * FROM canvas_nodes WHERE id = ?").get(id) as CanvasNode | undefined;
  if (node) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(node.canvas_id);
  }
  return node ?? null;
}

export function deleteCanvasNode(db: Database.Database, id: number) {
  const node = db.prepare("SELECT canvas_id FROM canvas_nodes WHERE id = ?").get(id) as { canvas_id: number } | undefined;
  const result = db.prepare("DELETE FROM canvas_nodes WHERE id = ?").run(id);
  if (node) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(node.canvas_id);
  }
  return result;
}

// ========================
// Canvas Edges CRUD
// ========================

export function listCanvasEdges(db: Database.Database, canvasId: number): CanvasEdge[] {
  return db.prepare("SELECT * FROM canvas_edges WHERE canvas_id = ? ORDER BY created_at").all(canvasId) as CanvasEdge[];
}

export function createCanvasEdge(db: Database.Database, data: {
  canvas_id: number;
  source_node_id: number;
  target_node_id: number;
  edge_type?: string;
  label?: string | null;
  style?: string | null;
}): CanvasEdge {
  const result = db.prepare(`
    INSERT INTO canvas_edges (canvas_id, source_node_id, target_node_id, edge_type, label, style)
    VALUES (@canvas_id, @source_node_id, @target_node_id, @edge_type, @label, @style)
  `).run({
    canvas_id: data.canvas_id,
    source_node_id: data.source_node_id,
    target_node_id: data.target_node_id,
    edge_type: data.edge_type ?? "manual",
    label: data.label ?? null,
    style: data.style ?? null,
  });
  db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(data.canvas_id);
  return db.prepare("SELECT * FROM canvas_edges WHERE id = ?").get(result.lastInsertRowid) as CanvasEdge;
}

export function updateCanvasEdge(db: Database.Database, id: number, data: Record<string, unknown>): CanvasEdge | null {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "canvas_id" && k !== "created_at");
  if (fields.length === 0) {
    return db.prepare("SELECT * FROM canvas_edges WHERE id = ?").get(id) as CanvasEdge ?? null;
  }

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE canvas_edges SET ${sets} WHERE id = @id`).run({ ...data, id });

  const edge = db.prepare("SELECT * FROM canvas_edges WHERE id = ?").get(id) as CanvasEdge | undefined;
  if (edge) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(edge.canvas_id);
  }
  return edge ?? null;
}

export function deleteCanvasEdge(db: Database.Database, id: number) {
  const edge = db.prepare("SELECT canvas_id FROM canvas_edges WHERE id = ?").get(id) as { canvas_id: number } | undefined;
  const result = db.prepare("DELETE FROM canvas_edges WHERE id = ?").run(id);
  if (edge) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(edge.canvas_id);
  }
  return result;
}

// ========================
// Canvas Frames CRUD
// ========================

export function listCanvasFrames(db: Database.Database, canvasId: number): CanvasFrame[] {
  return db.prepare("SELECT * FROM canvas_frames WHERE canvas_id = ? ORDER BY created_at").all(canvasId) as CanvasFrame[];
}

export function createCanvasFrame(db: Database.Database, data: {
  canvas_id: number;
  label?: string | null;
  position_x?: number;
  position_y?: number;
  width?: number;
  height?: number;
  color?: string | null;
}): CanvasFrame {
  const result = db.prepare(`
    INSERT INTO canvas_frames (canvas_id, label, position_x, position_y, width, height, color)
    VALUES (@canvas_id, @label, @position_x, @position_y, @width, @height, @color)
  `).run({
    canvas_id: data.canvas_id,
    label: data.label ?? null,
    position_x: data.position_x ?? 0,
    position_y: data.position_y ?? 0,
    width: data.width ?? 400,
    height: data.height ?? 300,
    color: data.color ?? null,
  });
  db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(data.canvas_id);
  return db.prepare("SELECT * FROM canvas_frames WHERE id = ?").get(result.lastInsertRowid) as CanvasFrame;
}

export function updateCanvasFrame(db: Database.Database, id: number, data: Record<string, unknown>): CanvasFrame | null {
  const fields = Object.keys(data).filter((k) => k !== "id" && k !== "canvas_id" && k !== "created_at");
  if (fields.length === 0) {
    return db.prepare("SELECT * FROM canvas_frames WHERE id = ?").get(id) as CanvasFrame ?? null;
  }

  const sets = fields.map((f) => `${f} = @${f}`).join(", ");
  db.prepare(`UPDATE canvas_frames SET ${sets} WHERE id = @id`).run({ ...data, id });

  const frame = db.prepare("SELECT * FROM canvas_frames WHERE id = ?").get(id) as CanvasFrame | undefined;
  if (frame) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(frame.canvas_id);
  }
  return frame ?? null;
}

export function deleteCanvasFrame(db: Database.Database, id: number) {
  const frame = db.prepare("SELECT canvas_id FROM canvas_frames WHERE id = ?").get(id) as { canvas_id: number } | undefined;
  const result = db.prepare("DELETE FROM canvas_frames WHERE id = ?").run(id);
  if (frame) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(frame.canvas_id);
  }
  return result;
}

// ========================
// Composite Queries
// ========================

export function getCanvasWithContents(db: Database.Database, canvasId: number): CanvasWithContents | null {
  const canvas = getCanvas(db, canvasId);
  if (!canvas) return null;

  const nodes = listCanvasNodes(db, canvasId);
  const edges = listCanvasEdges(db, canvasId);
  const frames = listCanvasFrames(db, canvasId);

  return { ...canvas, nodes, edges, frames };
}

/**
 * Reads existing DB relationships between entities currently on the canvas
 * and creates edges automatically (edge_type = 'relationship').
 *
 * Supported relationships:
 * - project <-> team_member (via project_team)
 * - project <-> process (via project_process)
 * - project <-> client (via projects.client_id)
 * - activity <-> project (via activity_project)
 * - activity <-> process (via activity_process)
 * - meeting_note <-> project (via meeting_notes.project_id)
 * - process <-> team_member (via processes.owner_id)
 * - resource <-> entity (via resource_links)
 */
export function autoPopulateRelationships(db: Database.Database, canvasId: number): CanvasEdge[] {
  const nodes = listCanvasNodes(db, canvasId);

  // Build lookup: entity_type+entity_id -> node id (skip note nodes with no entity_id)
  const nodeMap = new Map<string, number>();
  for (const n of nodes) {
    if (n.entity_id != null) {
      nodeMap.set(`${n.entity_type}:${n.entity_id}`, n.id);
    }
  }

  // Collect pairs to connect: [sourceNodeId, targetNodeId, label]
  const pairs: [number, number, string][] = [];
  const seen = new Set<string>();

  function addPair(sourceNodeId: number, targetNodeId: number, label: string) {
    const key = sourceNodeId < targetNodeId
      ? `${sourceNodeId}-${targetNodeId}`
      : `${targetNodeId}-${sourceNodeId}`;
    if (!seen.has(key)) {
      seen.add(key);
      pairs.push([sourceNodeId, targetNodeId, label]);
    }
  }

  // Gather entity IDs by type for batch queries
  const byType = new Map<string, number[]>();
  for (const n of nodes) {
    if (n.entity_id == null) continue;
    const arr = byType.get(n.entity_type) ?? [];
    arr.push(n.entity_id);
    byType.set(n.entity_type, arr);
  }

  const projectIds = byType.get("project") ?? [];
  const processIds = byType.get("process") ?? [];
  const activityIds = byType.get("activity") ?? [];
  const meetingIds = byType.get("meeting_note") ?? [];
  const resourceIds = byType.get("resource") ?? [];

  // project <-> team_member
  if (projectIds.length > 0) {
    const rows = db.prepare(
      `SELECT project_id, team_member_id FROM project_team WHERE project_id IN (${projectIds.map(() => "?").join(",")})`
    ).all(...projectIds) as { project_id: number; team_member_id: number }[];
    for (const r of rows) {
      const pNode = nodeMap.get(`project:${r.project_id}`);
      const tNode = nodeMap.get(`team_member:${r.team_member_id}`);
      if (pNode && tNode) addPair(pNode, tNode, "team member");
    }
  }

  // project <-> process
  if (projectIds.length > 0) {
    const rows = db.prepare(
      `SELECT project_id, process_id FROM project_process WHERE project_id IN (${projectIds.map(() => "?").join(",")})`
    ).all(...projectIds) as { project_id: number; process_id: number }[];
    for (const r of rows) {
      const pNode = nodeMap.get(`project:${r.project_id}`);
      const prNode = nodeMap.get(`process:${r.process_id}`);
      if (pNode && prNode) addPair(pNode, prNode, "process");
    }
  }

  // project <-> client (via projects.client_id)
  if (projectIds.length > 0) {
    const rows = db.prepare(
      `SELECT id, client_id FROM projects WHERE id IN (${projectIds.map(() => "?").join(",")}) AND client_id IS NOT NULL`
    ).all(...projectIds) as { id: number; client_id: number }[];
    for (const r of rows) {
      const pNode = nodeMap.get(`project:${r.id}`);
      const cNode = nodeMap.get(`client:${r.client_id}`);
      if (pNode && cNode) addPair(pNode, cNode, "client");
    }
  }

  // activity <-> project
  if (activityIds.length > 0) {
    const rows = db.prepare(
      `SELECT activity_id, project_id FROM activity_project WHERE activity_id IN (${activityIds.map(() => "?").join(",")})`
    ).all(...activityIds) as { activity_id: number; project_id: number }[];
    for (const r of rows) {
      const aNode = nodeMap.get(`activity:${r.activity_id}`);
      const pNode = nodeMap.get(`project:${r.project_id}`);
      if (aNode && pNode) addPair(aNode, pNode, "activity");
    }
  }

  // activity <-> process
  if (activityIds.length > 0) {
    const rows = db.prepare(
      `SELECT activity_id, process_id FROM activity_process WHERE activity_id IN (${activityIds.map(() => "?").join(",")})`
    ).all(...activityIds) as { activity_id: number; process_id: number }[];
    for (const r of rows) {
      const aNode = nodeMap.get(`activity:${r.activity_id}`);
      const prNode = nodeMap.get(`process:${r.process_id}`);
      if (aNode && prNode) addPair(aNode, prNode, "activity");
    }
  }

  // meeting_note <-> project (via meeting_notes.project_id)
  if (meetingIds.length > 0) {
    const rows = db.prepare(
      `SELECT id, project_id FROM meeting_notes WHERE id IN (${meetingIds.map(() => "?").join(",")}) AND project_id IS NOT NULL`
    ).all(...meetingIds) as { id: number; project_id: number }[];
    for (const r of rows) {
      const mNode = nodeMap.get(`meeting_note:${r.id}`);
      const pNode = nodeMap.get(`project:${r.project_id}`);
      if (mNode && pNode) addPair(mNode, pNode, "meeting");
    }
  }

  // process <-> team_member (via processes.owner_id)
  if (processIds.length > 0) {
    const rows = db.prepare(
      `SELECT id, owner_id FROM processes WHERE id IN (${processIds.map(() => "?").join(",")}) AND owner_id IS NOT NULL`
    ).all(...processIds) as { id: number; owner_id: number }[];
    for (const r of rows) {
      const prNode = nodeMap.get(`process:${r.id}`);
      const tNode = nodeMap.get(`team_member:${r.owner_id}`);
      if (prNode && tNode) addPair(prNode, tNode, "owner");
    }
  }

  // resource <-> entity (via resource_links)
  if (resourceIds.length > 0) {
    const rows = db.prepare(
      `SELECT resource_id, entity_type, entity_id FROM resource_links WHERE resource_id IN (${resourceIds.map(() => "?").join(",")})`
    ).all(...resourceIds) as { resource_id: number; entity_type: string; entity_id: number }[];
    for (const r of rows) {
      const rNode = nodeMap.get(`resource:${r.resource_id}`);
      const eNode = nodeMap.get(`${r.entity_type}:${r.entity_id}`);
      if (rNode && eNode) addPair(rNode, eNode, "resource");
    }
  }

  // Remove existing relationship edges on this canvas before inserting new ones
  db.prepare("DELETE FROM canvas_edges WHERE canvas_id = ? AND edge_type = 'relationship'").run(canvasId);

  const created: CanvasEdge[] = [];
  const insert = db.prepare(`
    INSERT INTO canvas_edges (canvas_id, source_node_id, target_node_id, edge_type, label)
    VALUES (?, ?, ?, 'relationship', ?)
  `);

  for (const [sourceId, targetId, label] of pairs) {
    const result = insert.run(canvasId, sourceId, targetId, label);
    created.push(
      db.prepare("SELECT * FROM canvas_edges WHERE id = ?").get(result.lastInsertRowid) as CanvasEdge
    );
  }

  if (created.length > 0) {
    db.prepare("UPDATE canvases SET updated_at = datetime('now') WHERE id = ?").run(canvasId);
  }

  return created;
}
