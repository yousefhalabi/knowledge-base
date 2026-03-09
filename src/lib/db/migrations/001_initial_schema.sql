-- 001: Initial schema for Knowledge Base app
-- All 7 content types + junction tables + tags + FTS5

-- ============================================
-- Core Tables
-- ============================================

CREATE TABLE IF NOT EXISTS team_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL CHECK (department IN ('Design', 'Research', 'Development', 'Strategy', 'Operations', 'Leadership')),
  skills TEXT, -- JSON array of strings
  bio TEXT,
  contact TEXT,
  availability TEXT NOT NULL DEFAULT 'Available' CHECK (availability IN ('Available', 'Busy', 'On Leave')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  industry TEXT,
  primary_contact TEXT,
  relationship_owner_id INTEGER REFERENCES team_members(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'On Hold', 'Archived')),
  start_date TEXT,
  end_date TEXT,
  description TEXT,
  deliverables TEXT,
  outcomes TEXT,
  lessons_learned TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS processes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Research', 'Design', 'Development', 'Strategy', 'Operations')),
  description TEXT,
  steps TEXT, -- Rich text / ordered steps
  templates TEXT, -- JSON array of file references
  tools_used TEXT, -- JSON array of strings
  owner_id INTEGER REFERENCES team_members(id) ON DELETE SET NULL,
  last_reviewed TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Research', 'Design', 'Strategy', 'Development')),
  description TEXT,
  methodology TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS resources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Template', 'Style Guide', 'Onboarding Guide', 'Proposal', 'Pitch Deck', 'Brand Guidelines', 'Other')),
  description TEXT,
  content TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meeting_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  notes TEXT,
  decisions TEXT,
  action_items TEXT, -- JSON array of action items
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================
-- Junction Tables (many-to-many)
-- ============================================

CREATE TABLE IF NOT EXISTS project_team (
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  team_member_id INTEGER NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, team_member_id)
);

CREATE TABLE IF NOT EXISTS project_process (
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  process_id INTEGER NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, process_id)
);

CREATE TABLE IF NOT EXISTS activity_project (
  activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  PRIMARY KEY (activity_id, project_id)
);

CREATE TABLE IF NOT EXISTS activity_process (
  activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  process_id INTEGER NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
  PRIMARY KEY (activity_id, process_id)
);

CREATE TABLE IF NOT EXISTS meeting_attendees (
  meeting_id INTEGER NOT NULL REFERENCES meeting_notes(id) ON DELETE CASCADE,
  team_member_id INTEGER NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  PRIMARY KEY (meeting_id, team_member_id)
);

CREATE TABLE IF NOT EXISTS resource_links (
  resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('project', 'process', 'activity')),
  entity_id INTEGER NOT NULL,
  PRIMARY KEY (resource_id, entity_type, entity_id)
);

-- ============================================
-- Tags (polymorphic)
-- ============================================

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS entity_tags (
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('project', 'process', 'activity', 'resource', 'meeting_note', 'team_member', 'client')),
  entity_id INTEGER NOT NULL,
  PRIMARY KEY (tag_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_entity_tags_entity ON entity_tags(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_tags_tag ON entity_tags(tag_id);

-- ============================================
-- Indexes for foreign keys and common queries
-- ============================================

CREATE INDEX IF NOT EXISTS idx_projects_client ON projects(client_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_processes_category ON processes(category);
CREATE INDEX IF NOT EXISTS idx_processes_owner ON processes(owner_id);
CREATE INDEX IF NOT EXISTS idx_activities_category ON activities(category);
CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);
CREATE INDEX IF NOT EXISTS idx_meeting_notes_date ON meeting_notes(date);
CREATE INDEX IF NOT EXISTS idx_meeting_notes_project ON meeting_notes(project_id);
CREATE INDEX IF NOT EXISTS idx_clients_relationship_owner ON clients(relationship_owner_id);

-- ============================================
-- FTS5 Full-Text Search Indexes
-- ============================================

CREATE VIRTUAL TABLE IF NOT EXISTS fts_team_members USING fts5(
  name, role, department, skills, bio, contact,
  content='team_members', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_clients USING fts5(
  name, industry, primary_contact, notes,
  content='clients', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_projects USING fts5(
  name, description, deliverables, outcomes, lessons_learned,
  content='projects', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_processes USING fts5(
  name, category, description, steps,
  content='processes', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_activities USING fts5(
  name, category, description, methodology,
  content='activities', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_resources USING fts5(
  title, type, description, content,
  content='resources', content_rowid='id'
);

CREATE VIRTUAL TABLE IF NOT EXISTS fts_meeting_notes USING fts5(
  title, notes, decisions,
  content='meeting_notes', content_rowid='id'
);

-- ============================================
-- FTS Triggers: keep FTS indexes in sync
-- ============================================

-- Team Members
CREATE TRIGGER IF NOT EXISTS fts_team_members_ai AFTER INSERT ON team_members BEGIN
  INSERT INTO fts_team_members(rowid, name, role, department, skills, bio, contact)
  VALUES (new.id, new.name, new.role, new.department, new.skills, new.bio, new.contact);
END;

CREATE TRIGGER IF NOT EXISTS fts_team_members_ad AFTER DELETE ON team_members BEGIN
  INSERT INTO fts_team_members(fts_team_members, rowid, name, role, department, skills, bio, contact)
  VALUES ('delete', old.id, old.name, old.role, old.department, old.skills, old.bio, old.contact);
END;

CREATE TRIGGER IF NOT EXISTS fts_team_members_au AFTER UPDATE ON team_members BEGIN
  INSERT INTO fts_team_members(fts_team_members, rowid, name, role, department, skills, bio, contact)
  VALUES ('delete', old.id, old.name, old.role, old.department, old.skills, old.bio, old.contact);
  INSERT INTO fts_team_members(rowid, name, role, department, skills, bio, contact)
  VALUES (new.id, new.name, new.role, new.department, new.skills, new.bio, new.contact);
END;

-- Clients
CREATE TRIGGER IF NOT EXISTS fts_clients_ai AFTER INSERT ON clients BEGIN
  INSERT INTO fts_clients(rowid, name, industry, primary_contact, notes)
  VALUES (new.id, new.name, new.industry, new.primary_contact, new.notes);
END;

CREATE TRIGGER IF NOT EXISTS fts_clients_ad AFTER DELETE ON clients BEGIN
  INSERT INTO fts_clients(fts_clients, rowid, name, industry, primary_contact, notes)
  VALUES ('delete', old.id, old.name, old.industry, old.primary_contact, old.notes);
END;

CREATE TRIGGER IF NOT EXISTS fts_clients_au AFTER UPDATE ON clients BEGIN
  INSERT INTO fts_clients(fts_clients, rowid, name, industry, primary_contact, notes)
  VALUES ('delete', old.id, old.name, old.industry, old.primary_contact, old.notes);
  INSERT INTO fts_clients(rowid, name, industry, primary_contact, notes)
  VALUES (new.id, new.name, new.industry, new.primary_contact, new.notes);
END;

-- Projects
CREATE TRIGGER IF NOT EXISTS fts_projects_ai AFTER INSERT ON projects BEGIN
  INSERT INTO fts_projects(rowid, name, description, deliverables, outcomes, lessons_learned)
  VALUES (new.id, new.name, new.description, new.deliverables, new.outcomes, new.lessons_learned);
END;

CREATE TRIGGER IF NOT EXISTS fts_projects_ad AFTER DELETE ON projects BEGIN
  INSERT INTO fts_projects(fts_projects, rowid, name, description, deliverables, outcomes, lessons_learned)
  VALUES ('delete', old.id, old.name, old.description, old.deliverables, old.outcomes, old.lessons_learned);
END;

CREATE TRIGGER IF NOT EXISTS fts_projects_au AFTER UPDATE ON projects BEGIN
  INSERT INTO fts_projects(fts_projects, rowid, name, description, deliverables, outcomes, lessons_learned)
  VALUES ('delete', old.id, old.name, old.description, old.deliverables, old.outcomes, old.lessons_learned);
  INSERT INTO fts_projects(rowid, name, description, deliverables, outcomes, lessons_learned)
  VALUES (new.id, new.name, new.description, new.deliverables, new.outcomes, new.lessons_learned);
END;

-- Processes
CREATE TRIGGER IF NOT EXISTS fts_processes_ai AFTER INSERT ON processes BEGIN
  INSERT INTO fts_processes(rowid, name, category, description, steps)
  VALUES (new.id, new.name, new.category, new.description, new.steps);
END;

CREATE TRIGGER IF NOT EXISTS fts_processes_ad AFTER DELETE ON processes BEGIN
  INSERT INTO fts_processes(fts_processes, rowid, name, category, description, steps)
  VALUES ('delete', old.id, old.name, old.category, old.description, old.steps);
END;

CREATE TRIGGER IF NOT EXISTS fts_processes_au AFTER UPDATE ON processes BEGIN
  INSERT INTO fts_processes(fts_processes, rowid, name, category, description, steps)
  VALUES ('delete', old.id, old.name, old.category, old.description, old.steps);
  INSERT INTO fts_processes(rowid, name, category, description, steps)
  VALUES (new.id, new.name, new.category, new.description, new.steps);
END;

-- Activities
CREATE TRIGGER IF NOT EXISTS fts_activities_ai AFTER INSERT ON activities BEGIN
  INSERT INTO fts_activities(rowid, name, category, description, methodology)
  VALUES (new.id, new.name, new.category, new.description, new.methodology);
END;

CREATE TRIGGER IF NOT EXISTS fts_activities_ad AFTER DELETE ON activities BEGIN
  INSERT INTO fts_activities(fts_activities, rowid, name, category, description, methodology)
  VALUES ('delete', old.id, old.name, old.category, old.description, old.methodology);
END;

CREATE TRIGGER IF NOT EXISTS fts_activities_au AFTER UPDATE ON activities BEGIN
  INSERT INTO fts_activities(fts_activities, rowid, name, category, description, methodology)
  VALUES ('delete', old.id, old.name, old.category, old.description, old.methodology);
  INSERT INTO fts_activities(rowid, name, category, description, methodology)
  VALUES (new.id, new.name, new.category, new.description, new.methodology);
END;

-- Resources
CREATE TRIGGER IF NOT EXISTS fts_resources_ai AFTER INSERT ON resources BEGIN
  INSERT INTO fts_resources(rowid, title, type, description, content)
  VALUES (new.id, new.title, new.type, new.description, new.content);
END;

CREATE TRIGGER IF NOT EXISTS fts_resources_ad AFTER DELETE ON resources BEGIN
  INSERT INTO fts_resources(fts_resources, rowid, title, type, description, content)
  VALUES ('delete', old.id, old.title, old.type, old.description, old.content);
END;

CREATE TRIGGER IF NOT EXISTS fts_resources_au AFTER UPDATE ON resources BEGIN
  INSERT INTO fts_resources(fts_resources, rowid, title, type, description, content)
  VALUES ('delete', old.id, old.title, old.type, old.description, old.content);
  INSERT INTO fts_resources(rowid, title, type, description, content)
  VALUES (new.id, new.title, new.type, new.description, new.content);
END;

-- Meeting Notes
CREATE TRIGGER IF NOT EXISTS fts_meeting_notes_ai AFTER INSERT ON meeting_notes BEGIN
  INSERT INTO fts_meeting_notes(rowid, title, notes, decisions)
  VALUES (new.id, new.title, new.notes, new.decisions);
END;

CREATE TRIGGER IF NOT EXISTS fts_meeting_notes_ad AFTER DELETE ON meeting_notes BEGIN
  INSERT INTO fts_meeting_notes(fts_meeting_notes, rowid, title, notes, decisions)
  VALUES ('delete', old.id, old.title, old.notes, old.decisions);
END;

CREATE TRIGGER IF NOT EXISTS fts_meeting_notes_au AFTER UPDATE ON meeting_notes BEGIN
  INSERT INTO fts_meeting_notes(fts_meeting_notes, rowid, title, notes, decisions)
  VALUES ('delete', old.id, old.title, old.notes, old.decisions);
  INSERT INTO fts_meeting_notes(rowid, title, notes, decisions)
  VALUES (new.id, new.title, new.notes, new.decisions);
END;

-- ============================================
-- Migration tracking table
-- ============================================

CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);
