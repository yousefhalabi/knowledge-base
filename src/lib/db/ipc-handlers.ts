// IPC handler registration for all database operations
// Called from the Electron main process

import { ipcMain, app, dialog } from "electron";
import type Database from "better-sqlite3";
import * as fs from "fs";
import * as path from "path";
import { randomUUID } from "crypto";
import * as teamMembers from "./queries/team-members";
import * as clients from "./queries/clients";
import * as projects from "./queries/projects";
import * as processes from "./queries/processes";
import * as activities from "./queries/activities";
import * as resources from "./queries/resources";
import * as meetingNotes from "./queries/meeting-notes";
import * as tags from "./queries/tags";
import * as search from "./queries/search";
import * as internalLinks from "./queries/internal-links";
import * as attachmentsQueries from "./queries/attachments";
import * as canvases from "./queries/canvases";

export function registerIpcHandlers(db: Database.Database): void {
  // Helper to wrap handlers with error handling
  function handle<T>(channel: string, fn: (...args: unknown[]) => T) {
    ipcMain.handle(channel, (_event, ...args) => {
      try {
        return { data: fn(...args) };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return { error: message };
      }
    });
  }

  // ========================
  // Team Members
  // ========================
  handle("team-members:list", (filters) => teamMembers.listTeamMembers(db, filters as Record<string, string>));
  handle("team-members:get", (id) => teamMembers.getTeamMember(db, id as number));
  handle("team-members:create", (data) => teamMembers.createTeamMember(db, data as Parameters<typeof teamMembers.createTeamMember>[1]));
  handle("team-members:update", (id, data) => teamMembers.updateTeamMember(db, id as number, data as Record<string, unknown>));
  handle("team-members:delete", (id) => teamMembers.deleteTeamMember(db, id as number));

  // ========================
  // Clients
  // ========================
  handle("clients:list", (filters) => clients.listClients(db, filters as Record<string, string>));
  handle("clients:get", (id) => clients.getClient(db, id as number));
  handle("clients:create", (data) => clients.createClient(db, data as Parameters<typeof clients.createClient>[1]));
  handle("clients:update", (id, data) => clients.updateClient(db, id as number, data as Record<string, unknown>));
  handle("clients:delete", (id) => clients.deleteClient(db, id as number));

  // ========================
  // Projects
  // ========================
  handle("projects:list", (filters) => projects.listProjects(db, filters as Record<string, string | number>));
  handle("projects:get", (id) => projects.getProject(db, id as number));
  handle("projects:create", (data) => projects.createProject(db, data as Parameters<typeof projects.createProject>[1]));
  handle("projects:update", (id, data) => projects.updateProject(db, id as number, data as Record<string, unknown>));
  handle("projects:delete", (id) => projects.deleteProject(db, id as number));
  handle("projects:set-team", (projectId, memberIds) => projects.setProjectTeamMembers(db, projectId as number, memberIds as number[]));
  handle("projects:add-team", (projectId, memberId) => projects.addTeamMemberToProject(db, projectId as number, memberId as number));
  handle("projects:remove-team", (projectId, memberId) => projects.removeTeamMemberFromProject(db, projectId as number, memberId as number));
  handle("projects:set-processes", (projectId, processIds) => projects.setProjectProcesses(db, projectId as number, processIds as number[]));
  handle("projects:add-process", (projectId, processId) => projects.addProcessToProject(db, projectId as number, processId as number));
  handle("projects:remove-process", (projectId, processId) => projects.removeProcessFromProject(db, projectId as number, processId as number));

  // ========================
  // Processes
  // ========================
  handle("processes:list", (filters) => processes.listProcesses(db, filters as Record<string, string>));
  handle("processes:get", (id) => processes.getProcess(db, id as number));
  handle("processes:create", (data) => processes.createProcess(db, data as Parameters<typeof processes.createProcess>[1]));
  handle("processes:update", (id, data) => processes.updateProcess(db, id as number, data as Record<string, unknown>));
  handle("processes:delete", (id) => processes.deleteProcess(db, id as number));

  // ========================
  // Activities
  // ========================
  handle("activities:list", (filters) => activities.listActivities(db, filters as Record<string, string>));
  handle("activities:get", (id) => activities.getActivity(db, id as number));
  handle("activities:create", (data) => activities.createActivity(db, data as Parameters<typeof activities.createActivity>[1]));
  handle("activities:update", (id, data) => activities.updateActivity(db, id as number, data as Record<string, unknown>));
  handle("activities:delete", (id) => activities.deleteActivity(db, id as number));
  handle("activities:set-projects", (activityId, projectIds) => activities.setActivityProjects(db, activityId as number, projectIds as number[]));
  handle("activities:set-processes", (activityId, processIds) => activities.setActivityProcesses(db, activityId as number, processIds as number[]));

  // ========================
  // Resources
  // ========================
  handle("resources:list", (filters) => resources.listResources(db, filters as Record<string, string>));
  handle("resources:get", (id) => resources.getResource(db, id as number));
  handle("resources:create", (data) => resources.createResource(db, data as Parameters<typeof resources.createResource>[1]));
  handle("resources:update", (id, data) => resources.updateResource(db, id as number, data as Record<string, unknown>));
  handle("resources:delete", (id) => resources.deleteResource(db, id as number));
  handle("resources:set-links", (resourceId, links) => resources.setResourceLinks(db, resourceId as number, links as { entity_type: string; entity_id: number }[]));

  // ========================
  // Meeting Notes
  // ========================
  handle("meetings:list", (filters) => meetingNotes.listMeetingNotes(db, filters as Record<string, number>));
  handle("meetings:get", (id) => meetingNotes.getMeetingNote(db, id as number));
  handle("meetings:create", (data) => meetingNotes.createMeetingNote(db, data as Parameters<typeof meetingNotes.createMeetingNote>[1]));
  handle("meetings:update", (id, data) => meetingNotes.updateMeetingNote(db, id as number, data as Record<string, unknown>));
  handle("meetings:delete", (id) => meetingNotes.deleteMeetingNote(db, id as number));
  handle("meetings:set-attendees", (meetingId, memberIds) => meetingNotes.setMeetingAttendees(db, meetingId as number, memberIds as number[]));

  // ========================
  // Tags
  // ========================
  handle("tags:list", () => tags.listTags(db));
  handle("tags:create", (name) => tags.createTag(db, name as string));
  handle("tags:delete", (id) => tags.deleteTag(db, id as number));
  handle("tags:rename", (id, name) => tags.renameTag(db, id as number, name as string));
  handle("tags:get-entity-tags", (entityType, entityId) => tags.getEntityTags(db, entityType as string, entityId as number));
  handle("tags:set-entity-tags", (entityType, entityId, tagIds) => tags.setEntityTags(db, entityType as string, entityId as number, tagIds as number[]));
  handle("tags:add-entity-tag", (entityType, entityId, tagId) => tags.addEntityTag(db, entityType as string, entityId as number, tagId as number));
  handle("tags:remove-entity-tag", (entityType, entityId, tagId) => tags.removeEntityTag(db, entityType as string, entityId as number, tagId as number));

  // ========================
  // Search
  // ========================
  handle("search", (query, limit) => search.searchAll(db, query as string, limit as number | undefined));

  // ========================
  // Internal Links / Backlinks
  // ========================
  handle("links:sync", (sourceType, sourceId, sourceField, links) =>
    internalLinks.syncLinks(db, sourceType as string, sourceId as number, sourceField as string, links as { target_type: string; target_id: number }[]));
  handle("links:backlinks", (targetType, targetId) =>
    internalLinks.getBacklinks(db, targetType as string, targetId as number));
  handle("links:outgoing", (sourceType, sourceId) =>
    internalLinks.getOutgoingLinks(db, sourceType as string, sourceId as number));
  handle("links:search-entities", (query, limit) =>
    internalLinks.searchLinkableEntities(db, query as string, limit as number | undefined));

  // ========================
  // Canvases
  // ========================
  handle("canvases:list", () => canvases.listCanvases(db));
  handle("canvases:get", (id) => canvases.getCanvas(db, id as number));
  handle("canvases:get-with-contents", (id) => canvases.getCanvasWithContents(db, id as number));
  handle("canvases:create", (data) => canvases.createCanvas(db, data as Parameters<typeof canvases.createCanvas>[1]));
  handle("canvases:update", (id, data) => canvases.updateCanvas(db, id as number, data as Record<string, unknown>));
  handle("canvases:delete", (id) => canvases.deleteCanvas(db, id as number));

  // Canvas Nodes
  handle("canvases:nodes:list", (canvasId) => canvases.listCanvasNodes(db, canvasId as number));
  handle("canvases:nodes:create", (data) => canvases.createCanvasNode(db, data as Parameters<typeof canvases.createCanvasNode>[1]));
  handle("canvases:nodes:update", (id, data) => canvases.updateCanvasNode(db, id as number, data as Record<string, unknown>));
  handle("canvases:nodes:delete", (id) => canvases.deleteCanvasNode(db, id as number));

  // Canvas Edges
  handle("canvases:edges:list", (canvasId) => canvases.listCanvasEdges(db, canvasId as number));
  handle("canvases:edges:create", (data) => canvases.createCanvasEdge(db, data as Parameters<typeof canvases.createCanvasEdge>[1]));
  handle("canvases:edges:update", (id, data) => canvases.updateCanvasEdge(db, id as number, data as Record<string, unknown>));
  handle("canvases:edges:delete", (id) => canvases.deleteCanvasEdge(db, id as number));

  // Canvas Frames
  handle("canvases:frames:list", (canvasId) => canvases.listCanvasFrames(db, canvasId as number));
  handle("canvases:frames:create", (data) => canvases.createCanvasFrame(db, data as Parameters<typeof canvases.createCanvasFrame>[1]));
  handle("canvases:frames:update", (id, data) => canvases.updateCanvasFrame(db, id as number, data as Record<string, unknown>));
  handle("canvases:frames:delete", (id) => canvases.deleteCanvasFrame(db, id as number));

  // Auto-populate relationships
  handle("canvases:auto-populate", (canvasId) => canvases.autoPopulateRelationships(db, canvasId as number));

  // ========================
  // Attachments
  // ========================

  function getAttachmentsDir(): string {
    const dir = process.env.NODE_ENV === "development"
      ? path.join(process.cwd(), "attachments")
      : path.join(app.getPath("userData"), "attachments");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  handle("attachments:list", (entityType, entityId) =>
    attachmentsQueries.listAttachments(db, entityType as string, entityId as number));

  handle("attachments:get", (id) =>
    attachmentsQueries.getAttachment(db, id as number));

  handle("attachments:delete", (id) => {
    const att = attachmentsQueries.getAttachment(db, id as number);
    if (att && fs.existsSync(att.path)) {
      fs.unlinkSync(att.path);
    }
    attachmentsQueries.deleteAttachment(db, id as number);
  });

  // Upload via file dialog
  ipcMain.handle("attachments:upload", async (_event, entityType: string, entityId: number) => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ["openFile", "multiSelections"],
      });
      if (result.canceled || result.filePaths.length === 0) {
        return { data: [] };
      }

      const dir = getAttachmentsDir();
      const created: attachmentsQueries.Attachment[] = [];

      for (const filePath of result.filePaths) {
        const originalName = path.basename(filePath);
        const ext = path.extname(originalName);
        const filename = `${randomUUID()}${ext}`;
        const destPath = path.join(dir, filename);

        fs.copyFileSync(filePath, destPath);
        const stats = fs.statSync(destPath);

        // Determine MIME type from extension
        const mimeMap: Record<string, string> = {
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".gif": "image/gif",
          ".webp": "image/webp",
          ".svg": "image/svg+xml",
          ".pdf": "application/pdf",
          ".doc": "application/msword",
          ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ".xls": "application/vnd.ms-excel",
          ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          ".txt": "text/plain",
          ".csv": "text/csv",
          ".zip": "application/zip",
          ".mp4": "video/mp4",
          ".mp3": "audio/mpeg",
        };
        const mimeType = mimeMap[ext.toLowerCase()] || "application/octet-stream";

        const att = attachmentsQueries.createAttachment(db, {
          entity_type: entityType,
          entity_id: entityId,
          filename,
          original_name: originalName,
          mime_type: mimeType,
          size: stats.size,
          path: destPath,
        });
        created.push(att);
      }

      return { data: created };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return { error: message };
    }
  });

  // Read file contents for preview (returns base64)
  handle("attachments:read-file", (id) => {
    const att = attachmentsQueries.getAttachment(db, id as number);
    if (!att || !fs.existsSync(att.path)) {
      throw new Error("File not found");
    }
    const buffer = fs.readFileSync(att.path);
    return {
      data: buffer.toString("base64"),
      mime_type: att.mime_type,
      original_name: att.original_name,
    };
  });
}
