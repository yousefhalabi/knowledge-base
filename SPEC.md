# Knowledge Base Application — Specification Document

## Overview

An internal knowledge base for a UX agency (30–50 people) to serve as a single source of truth for projects, processes, activities, team information, and organizational knowledge.

## Goals

- Consolidate scattered information into one place
- Preserve institutional knowledge
- Help new hires get up to speed quickly
- Make it easy for anyone to find and contribute information

## Tech Stack

- **Frontend/App:** Next.js with Electron (desktop app)
- **Database:** SQLite (local development, migrateable to cloud DB later)
- **Deployment:** Local development initially, cloud deployment later
- **Styling:** Tailwind CSS + shadcn/ui (Radix-based, fully customizable components)

## Users

- 30–50 internal team members (designers, PMs, developers, leadership)
- No client-facing access
- No roles or permissions — everyone has full read/write access
- Simple authentication (can start with basic login, evolve later)

---

## Content Sections

### 1. Projects

A record of every client project the agency has worked on.

| Field | Type | Notes |
|---|---|---|
| Project name | Text | Required |
| Client | Text | Required |
| Status | Enum | Active, Completed, On Hold, Archived |
| Timeline | Date range | Start and end dates |
| Team members | Relation | Links to Team directory |
| Description | Rich text | Brief overview of the project |
| Deliverables | Rich text / checklist | What was produced |
| Outcomes | Rich text | Results, metrics, impact |
| Lessons learned | Rich text | Retrospective notes |
| Tags | Multi-select | For filtering/search |

### 2. Processes

Step-by-step workflows the agency follows.

| Field | Type | Notes |
|---|---|---|
| Process name | Text | e.g. "Discovery Workshop", "Dev Handoff" |
| Category | Enum | Research, Design, Development, Strategy, Operations |
| Description | Rich text | What this process is and when to use it |
| Steps | Ordered rich text | Step-by-step instructions |
| Templates | File attachments | Downloadable templates, checklists |
| Tools used | Multi-select | Figma, Miro, Jira, etc. |
| Owner | Relation | Who maintains this process |
| Last reviewed | Date | When it was last updated/verified |
| Tags | Multi-select | For filtering/search |

### 3. Activities / Services

The agency's service offerings and methodologies.

| Field | Type | Notes |
|---|---|---|
| Activity name | Text | e.g. "User Research", "Design Systems" |
| Category | Enum | Research, Design, Strategy, Development |
| Description | Rich text | What this activity involves |
| Methodology | Rich text | How the agency approaches it |
| Case studies | Relation | Links to relevant Projects |
| Related processes | Relation | Links to Processes used |
| Tags | Multi-select | For filtering/search |

### 4. Team Directory

People, roles, and organizational structure.

| Field | Type | Notes |
|---|---|---|
| Name | Text | Required |
| Role / Title | Text | Required |
| Department | Enum | Design, Research, Development, Strategy, Operations, Leadership |
| Skills | Multi-select | e.g. Figma, prototyping, user interviews |
| Bio | Rich text | Short background |
| Contact | Text | Email, Slack handle |
| Projects | Relation | Links to Projects they've worked on |
| Availability | Enum | Available, Busy, On Leave |

### 5. Resources Library

Reusable assets, guides, and reference materials.

| Field | Type | Notes |
|---|---|---|
| Title | Text | Required |
| Type | Enum | Template, Style Guide, Onboarding Guide, Proposal, Pitch Deck, Brand Guidelines, Other |
| Description | Rich text | What this resource is |
| Content | Rich text / file | The actual resource or attachment |
| Related to | Relation | Links to Projects, Processes, or Activities |
| Tags | Multi-select | For filtering/search |

### 6. Meeting Notes & Decisions Log

A record of important meetings and decisions.

| Field | Type | Notes |
|---|---|---|
| Title | Text | Required |
| Date | Date | Required |
| Attendees | Relation | Links to Team directory |
| Project | Relation | Optional link to a Project |
| Notes | Rich text | Meeting content |
| Decisions | Rich text | Key decisions made |
| Action items | Checklist | Follow-ups with assignees |
| Tags | Multi-select | For filtering/search |

### 7. Clients

Client contact info and relationship history.

| Field | Type | Notes |
|---|---|---|
| Client name | Text | Required |
| Industry | Text | Optional |
| Primary contact | Text | Name, email, phone |
| Relationship owner | Relation | Links to Team directory |
| Projects | Relation | Links to Projects |
| Notes | Rich text | Relationship context, preferences |

---

## Core Features

### Search
- Global full-text search across all sections
- Filter by tags, category, status, date
- Search results show previews with highlighted matches

### Rich Text Editor
- Headings, bold, italic, lists, code blocks
- Image and file embedding
- Internal linking (link to other entries in the knowledge base)
- Markdown support

### Navigation
- Sidebar with section categories
- Breadcrumb navigation
- Quick-jump / command palette (Cmd+K)
- Recently viewed items

### Relationships
- Entries can link to each other (e.g. a Project links to its Team members and Processes used)
- Backlinks shown automatically (e.g. viewing a person shows all their Projects)

### Tags & Organization
- Flexible tagging system across all content types
- Filterable views per section

### File Attachments
- Upload and attach files to any entry (PDFs, images, Figma links, etc.)
- Preview where possible

---

## UI / UX Guidelines

- Clean, minimal interface — this is a UX agency, the tool should reflect that
- Fast and responsive — prioritize speed
- Low friction to create and edit content
- Dashboard/home page showing recent activity and quick links to each section

---

## Data Model Summary

```
Client (1) ──── (many) Project
Project (many) ──── (many) Team Member
Project (many) ──── (many) Process
Project (1) ──── (many) Meeting Note
Activity (many) ──── (many) Project
Activity (many) ──── (many) Process
Resource ──── (many) [Project | Process | Activity]
```

---

## Future Considerations (Out of Scope for V1)

- Cloud deployment and multi-device sync
- Role-based permissions (admin, editor, viewer)
- Version history / audit log for entries
- Notifications (e.g. "Process X was updated")
- API integrations (Slack, Figma, Jira, Google Workspace)
- AI-powered search and suggestions
- Comments and discussions on entries
- Export to PDF / share externally

---

## V1 Scope

Build a functional local desktop app (Next.js + Electron) with:

1. All 7 content sections with CRUD operations
2. Rich text editing
3. Relationships and backlinking between entries
4. Global search
5. Tag-based filtering
6. File attachments
7. Sidebar navigation + command palette
8. SQLite database for local storage
