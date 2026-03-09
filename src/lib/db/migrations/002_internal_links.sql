-- 002: Internal links table for tracking backlinks between entities

CREATE TABLE IF NOT EXISTS internal_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_type TEXT NOT NULL CHECK (source_type IN ('project', 'process', 'activity', 'resource', 'meeting_note', 'team_member', 'client')),
  source_id INTEGER NOT NULL,
  source_field TEXT NOT NULL, -- which rich text field contains the link
  target_type TEXT NOT NULL CHECK (target_type IN ('project', 'process', 'activity', 'resource', 'meeting_note', 'team_member', 'client')),
  target_id INTEGER NOT NULL,
  UNIQUE(source_type, source_id, source_field, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_internal_links_source ON internal_links(source_type, source_id);
CREATE INDEX IF NOT EXISTS idx_internal_links_target ON internal_links(target_type, target_id);
