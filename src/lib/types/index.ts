// Type definitions for the Knowledge Base app

export interface BaseEntity {
  id: number;
  created_at: string;
  updated_at: string;
}

// ============================================
// Core Entities
// ============================================

export type Department = "Design" | "Research" | "Development" | "Strategy" | "Operations" | "Leadership";
export type Availability = "Available" | "Busy" | "On Leave";

export interface TeamMember extends BaseEntity {
  name: string;
  role: string;
  department: Department;
  skills: string | null; // JSON array
  bio: string | null;
  contact: string | null;
  availability: Availability;
}

export interface Client extends BaseEntity {
  name: string;
  industry: string | null;
  primary_contact: string | null;
  relationship_owner_id: number | null;
  notes: string | null;
}

export type ProjectStatus = "Active" | "Completed" | "On Hold" | "Archived";

export interface Project extends BaseEntity {
  name: string;
  client_id: number | null;
  status: ProjectStatus;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  deliverables: string | null;
  outcomes: string | null;
  lessons_learned: string | null;
}

export type ProcessCategory = "Research" | "Design" | "Development" | "Strategy" | "Operations";

export interface Process extends BaseEntity {
  name: string;
  category: ProcessCategory;
  description: string | null;
  steps: string | null;
  templates: string | null; // JSON array
  tools_used: string | null; // JSON array
  owner_id: number | null;
  last_reviewed: string | null;
}

export type ActivityCategory = "Research" | "Design" | "Strategy" | "Development";

export interface Activity extends BaseEntity {
  name: string;
  category: ActivityCategory;
  description: string | null;
  methodology: string | null;
}

export type ResourceType = "Template" | "Style Guide" | "Onboarding Guide" | "Proposal" | "Pitch Deck" | "Brand Guidelines" | "Other";

export interface Resource extends BaseEntity {
  title: string;
  type: ResourceType;
  description: string | null;
  content: string | null;
}

export interface MeetingNote extends BaseEntity {
  title: string;
  date: string;
  project_id: number | null;
  notes: string | null;
  decisions: string | null;
  action_items: string | null; // JSON array
}

// ============================================
// Tags
// ============================================

export interface Tag {
  id: number;
  name: string;
}

export type EntityType = "project" | "process" | "activity" | "resource" | "meeting_note" | "team_member" | "client";

export interface EntityTag {
  tag_id: number;
  entity_type: EntityType;
  entity_id: number;
}

// ============================================
// Canvas
// ============================================

export type CanvasNodeEntityType = "project" | "team_member" | "client" | "process" | "activity" | "resource" | "meeting_note" | "note";
export type CanvasEdgeType = "relationship" | "manual";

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
  entity_type: CanvasNodeEntityType;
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
  edge_type: CanvasEdgeType;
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

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}

export interface ApiError {
  error: string;
  details?: string;
}

// ============================================
// Search
// ============================================

export interface SearchResult {
  entity_type: EntityType;
  entity_id: number;
  title: string;
  snippet: string;
  rank: number;
}
