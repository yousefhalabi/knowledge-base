// Client-side API layer using Electron IPC
// All functions call window.electronAPI.invoke() which bridges to the main process

type ApiResult<T> = { data: T } | { error: string };

async function invoke<T>(channel: string, ...args: unknown[]): Promise<T> {
  const result = (await window.electronAPI.invoke(channel, ...args)) as ApiResult<T>;
  if ("error" in result) {
    throw new Error(result.error);
  }
  return result.data;
}

// ========================
// Team Members
// ========================

export const teamMembers = {
  list: (filters?: { department?: string; availability?: string }) =>
    invoke<unknown[]>("team-members:list", filters),
  get: (id: number) => invoke<unknown>("team-members:get", id),
  create: (data: { name: string; role: string; department: string; skills?: string | null; bio?: string | null; contact?: string | null; availability?: string }) =>
    invoke<unknown>("team-members:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("team-members:update", id, data),
  delete: (id: number) => invoke<unknown>("team-members:delete", id),
};

// ========================
// Clients
// ========================

export const clients = {
  list: (filters?: { industry?: string }) =>
    invoke<unknown[]>("clients:list", filters),
  get: (id: number) => invoke<unknown>("clients:get", id),
  create: (data: { name: string; industry?: string | null; primary_contact?: string | null; relationship_owner_id?: number | null; notes?: string | null }) =>
    invoke<unknown>("clients:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("clients:update", id, data),
  delete: (id: number) => invoke<unknown>("clients:delete", id),
};

// ========================
// Projects
// ========================

export const projects = {
  list: (filters?: { status?: string; client_id?: number }) =>
    invoke<unknown[]>("projects:list", filters),
  get: (id: number) => invoke<unknown>("projects:get", id),
  create: (data: { name: string; client_id?: number | null; status?: string; start_date?: string | null; end_date?: string | null; description?: string | null; deliverables?: string | null; outcomes?: string | null; lessons_learned?: string | null }) =>
    invoke<unknown>("projects:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("projects:update", id, data),
  delete: (id: number) => invoke<unknown>("projects:delete", id),
  setTeamMembers: (projectId: number, memberIds: number[]) =>
    invoke<void>("projects:set-team", projectId, memberIds),
  addTeamMember: (projectId: number, memberId: number) =>
    invoke<void>("projects:add-team", projectId, memberId),
  removeTeamMember: (projectId: number, memberId: number) =>
    invoke<void>("projects:remove-team", projectId, memberId),
  setProcesses: (projectId: number, processIds: number[]) =>
    invoke<void>("projects:set-processes", projectId, processIds),
  addProcess: (projectId: number, processId: number) =>
    invoke<void>("projects:add-process", projectId, processId),
  removeProcess: (projectId: number, processId: number) =>
    invoke<void>("projects:remove-process", projectId, processId),
};

// ========================
// Processes
// ========================

export const processes = {
  list: (filters?: { category?: string }) =>
    invoke<unknown[]>("processes:list", filters),
  get: (id: number) => invoke<unknown>("processes:get", id),
  create: (data: { name: string; category: string; description?: string | null; steps?: string | null; templates?: string | null; tools_used?: string | null; owner_id?: number | null; last_reviewed?: string | null }) =>
    invoke<unknown>("processes:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("processes:update", id, data),
  delete: (id: number) => invoke<unknown>("processes:delete", id),
};

// ========================
// Activities
// ========================

export const activities = {
  list: (filters?: { category?: string }) =>
    invoke<unknown[]>("activities:list", filters),
  get: (id: number) => invoke<unknown>("activities:get", id),
  create: (data: { name: string; category: string; description?: string | null; methodology?: string | null }) =>
    invoke<unknown>("activities:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("activities:update", id, data),
  delete: (id: number) => invoke<unknown>("activities:delete", id),
  setProjects: (activityId: number, projectIds: number[]) =>
    invoke<void>("activities:set-projects", activityId, projectIds),
  setProcesses: (activityId: number, processIds: number[]) =>
    invoke<void>("activities:set-processes", activityId, processIds),
};

// ========================
// Resources
// ========================

export const resources = {
  list: (filters?: { type?: string }) =>
    invoke<unknown[]>("resources:list", filters),
  get: (id: number) => invoke<unknown>("resources:get", id),
  create: (data: { title: string; type: string; description?: string | null; content?: string | null }) =>
    invoke<unknown>("resources:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("resources:update", id, data),
  delete: (id: number) => invoke<unknown>("resources:delete", id),
  setLinks: (resourceId: number, links: { entity_type: string; entity_id: number }[]) =>
    invoke<void>("resources:set-links", resourceId, links),
};

// ========================
// Meeting Notes
// ========================

export const meetings = {
  list: (filters?: { project_id?: number }) =>
    invoke<unknown[]>("meetings:list", filters),
  get: (id: number) => invoke<unknown>("meetings:get", id),
  create: (data: { title: string; date: string; project_id?: number | null; notes?: string | null; decisions?: string | null; action_items?: string | null }) =>
    invoke<unknown>("meetings:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("meetings:update", id, data),
  delete: (id: number) => invoke<unknown>("meetings:delete", id),
  setAttendees: (meetingId: number, memberIds: number[]) =>
    invoke<void>("meetings:set-attendees", meetingId, memberIds),
};

// ========================
// Tags
// ========================

export const tags = {
  list: () => invoke<unknown[]>("tags:list"),
  create: (name: string) => invoke<unknown>("tags:create", name),
  delete: (id: number) => invoke<unknown>("tags:delete", id),
  rename: (id: number, name: string) => invoke<unknown>("tags:rename", id, name),
  getForEntity: (entityType: string, entityId: number) =>
    invoke<unknown[]>("tags:get-entity-tags", entityType, entityId),
  setForEntity: (entityType: string, entityId: number, tagIds: number[]) =>
    invoke<void>("tags:set-entity-tags", entityType, entityId, tagIds),
  addToEntity: (entityType: string, entityId: number, tagId: number) =>
    invoke<void>("tags:add-entity-tag", entityType, entityId, tagId),
  removeFromEntity: (entityType: string, entityId: number, tagId: number) =>
    invoke<void>("tags:remove-entity-tag", entityType, entityId, tagId),
};

// ========================
// Search
// ========================

export const search = {
  query: (query: string, limit?: number) =>
    invoke<unknown[]>("search", query, limit),
};

// ========================
// Internal Links / Backlinks
// ========================

export const links = {
  sync: (sourceType: string, sourceId: number, sourceField: string, targets: { target_type: string; target_id: number }[]) =>
    invoke<void>("links:sync", sourceType, sourceId, sourceField, targets),
  getBacklinks: (targetType: string, targetId: number) =>
    invoke<{ source_type: string; source_id: number; source_field: string; title: string }[]>("links:backlinks", targetType, targetId),
  getOutgoing: (sourceType: string, sourceId: number) =>
    invoke<unknown[]>("links:outgoing", sourceType, sourceId),
  searchEntities: (query: string, limit?: number) =>
    invoke<{ entity_type: string; entity_id: number; title: string; subtitle: string }[]>("links:search-entities", query, limit),
};

// ========================
// Canvases
// ========================

export const canvases = {
  list: () =>
    invoke<unknown[]>("canvases:list"),
  get: (id: number) =>
    invoke<unknown>("canvases:get", id),
  getWithContents: (id: number) =>
    invoke<unknown>("canvases:get-with-contents", id),
  create: (data: { name: string; description?: string | null }) =>
    invoke<unknown>("canvases:create", data),
  update: (id: number, data: Record<string, unknown>) =>
    invoke<unknown>("canvases:update", id, data),
  delete: (id: number) =>
    invoke<unknown>("canvases:delete", id),

  // Nodes
  nodes: {
    list: (canvasId: number) =>
      invoke<unknown[]>("canvases:nodes:list", canvasId),
    create: (data: { canvas_id: number; entity_type: string; entity_id?: number | null; position_x?: number; position_y?: number; width?: number; height?: number; node_data?: string | null }) =>
      invoke<unknown>("canvases:nodes:create", data),
    update: (id: number, data: Record<string, unknown>) =>
      invoke<unknown>("canvases:nodes:update", id, data),
    delete: (id: number) =>
      invoke<unknown>("canvases:nodes:delete", id),
  },

  // Edges
  edges: {
    list: (canvasId: number) =>
      invoke<unknown[]>("canvases:edges:list", canvasId),
    create: (data: { canvas_id: number; source_node_id: number; target_node_id: number; edge_type?: string; label?: string | null; style?: string | null }) =>
      invoke<unknown>("canvases:edges:create", data),
    update: (id: number, data: Record<string, unknown>) =>
      invoke<unknown>("canvases:edges:update", id, data),
    delete: (id: number) =>
      invoke<unknown>("canvases:edges:delete", id),
  },

  // Frames
  frames: {
    list: (canvasId: number) =>
      invoke<unknown[]>("canvases:frames:list", canvasId),
    create: (data: { canvas_id: number; label?: string | null; position_x?: number; position_y?: number; width?: number; height?: number; color?: string | null }) =>
      invoke<unknown>("canvases:frames:create", data),
    update: (id: number, data: Record<string, unknown>) =>
      invoke<unknown>("canvases:frames:update", id, data),
    delete: (id: number) =>
      invoke<unknown>("canvases:frames:delete", id),
  },

  // Auto-populate relationships
  autoPopulate: (canvasId: number) =>
    invoke<unknown[]>("canvases:auto-populate", canvasId),
};

// ========================
// Attachments
// ========================

export interface AttachmentInfo {
  id: number;
  entity_type: string;
  entity_id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  path: string;
  created_at: string;
}

export const fileAttachments = {
  list: (entityType: string, entityId: number) =>
    invoke<AttachmentInfo[]>("attachments:list", entityType, entityId),
  get: (id: number) =>
    invoke<AttachmentInfo>("attachments:get", id),
  upload: (entityType: string, entityId: number) =>
    invoke<AttachmentInfo[]>("attachments:upload", entityType, entityId),
  delete: (id: number) =>
    invoke<void>("attachments:delete", id),
  readFile: (id: number) =>
    invoke<{ data: string; mime_type: string; original_name: string }>("attachments:read-file", id),
};
