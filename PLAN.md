# Development Plan — Knowledge Base App

## Phase 1: Project Scaffolding & Foundation

### 1.1 — Initialize Next.js + Electron
- Set up Next.js project with TypeScript
- Integrate Electron (using electron-builder or electron-forge)
- Configure dev workflow: `npm run dev` launches Electron with Next.js
- Set up hot reload for both renderer and main process

### 1.2 — Database Setup
- Install and configure better-sqlite3 (synchronous, fast, works well with Electron)
- Design schema based on SPEC.md data models
- Create migration system for schema changes
- Seed script with sample data for development

### 1.3 — Project Structure
```
src/
  app/                  # Next.js app router pages
    (dashboard)/        # Home/dashboard
    projects/           # Projects section
    processes/          # Processes section
    activities/         # Activities section
    team/               # Team directory
    resources/          # Resources library
    meetings/           # Meeting notes
    clients/            # Clients section
  components/
    ui/                 # Reusable UI primitives (buttons, inputs, cards)
    layout/             # Sidebar, header, breadcrumbs
    editor/             # Rich text editor components
    search/             # Search UI
  lib/
    db/                 # Database connection, queries, migrations
    types/              # TypeScript types/interfaces
  electron/
    main.ts             # Electron main process
    preload.ts          # Preload script for IPC
```

---

## Phase 2: Core Layout & Navigation

### 2.1 — App Shell
- Sidebar navigation with all 7 sections
- Header with search bar
- Breadcrumb navigation
- Responsive layout

### 2.2 — Command Palette
- Cmd+K shortcut to open
- Search across all sections
- Quick navigation to any entry

### 2.3 — Dashboard / Home Page
- Recent activity feed
- Quick links to each section
- Counts/stats per section

---

## Phase 3: Data Layer & CRUD

### 3.1 — Database Schema
- Create tables for all 7 content types
- Junction tables for many-to-many relationships (project_team, project_process, etc.)
- Tags table with polymorphic tagging
- Full-text search index (SQLite FTS5)

### 3.2 — API Layer
- Next.js API routes (or Electron IPC) for all CRUD operations
- Consistent patterns: list, get, create, update, delete per entity
- Relationship management endpoints
- Search endpoint using FTS5

### 3.3 — CRUD UI per Section
Build list + detail views for each section in this order:

1. **Team** — simplest model, no dependencies
2. **Clients** — simple, links to team
3. **Projects** — links to team + clients
4. **Processes** — links to team
5. **Activities** — links to projects + processes
6. **Resources** — links to projects, processes, activities
7. **Meeting Notes** — links to team + projects

Each section gets:
- List view with filtering and sorting
- Detail/edit view with form
- Create new entry modal or page
- Delete with confirmation

---

## Phase 4: Rich Text Editor

### 4.1 — Editor Setup
- Integrate Tiptap (or similar: Plate, BlockNote)
- Support: headings, bold, italic, lists, code blocks, blockquotes
- Image embedding
- Markdown shortcuts

### 4.2 — Internal Linking
- `@mention` or `[[wiki-link]]` syntax to link to other entries
- Autocomplete dropdown when typing links
- Backlink display on entry detail pages

---

## Phase 5: Search & Discovery

### 5.1 — Global Search
- Full-text search powered by SQLite FTS5
- Search across all content types
- Results grouped by section with preview snippets
- Highlighted matches

### 5.2 — Filtering & Tags
- Tag management (create, rename, delete)
- Filter entries by tags within each section
- Filter by status, category, date range

---

## Phase 6: File Attachments

### 6.1 — File Upload
- Drag-and-drop file upload on any entry
- Store files locally (app data directory)
- File metadata in database (name, type, size, path)

### 6.2 — File Preview
- Image preview inline
- PDF preview if possible
- Download link for all other types

---

## Phase 7: Polish & QA

### 7.1 — UI Polish
- Consistent spacing, typography, colors
- Loading states and empty states
- Error handling and validation messages
- Keyboard navigation support

### 7.2 — Performance
- Optimize database queries
- Lazy loading for large lists
- Debounced search

### 7.3 — Testing
- Core database operations
- Critical user flows

---

## Build Order Summary

| Order | What | Depends On |
|-------|------|------------|
| 1 | Next.js + Electron scaffold | — |
| 2 | SQLite + schema + migrations | 1 |
| 3 | App shell (sidebar, header, breadcrumbs) | 1 |
| 4 | Team CRUD | 2, 3 |
| 5 | Clients CRUD | 4 |
| 6 | Projects CRUD | 4, 5 |
| 7 | Processes CRUD | 4 |
| 8 | Activities CRUD | 6, 7 |
| 9 | Resources CRUD | 6, 7, 8 |
| 10 | Meeting Notes CRUD | 4, 6 |
| 11 | Rich text editor | 3 |
| 12 | Internal linking + backlinks | 11, 4–10 |
| 13 | Global search (FTS5) | 2, 4–10 |
| 14 | Tags & filtering | 4–10 |
| 15 | File attachments | 4–10 |
| 16 | Command palette | 13 |
| 17 | Dashboard | 4–10 |
| 18 | Polish & QA | All |
