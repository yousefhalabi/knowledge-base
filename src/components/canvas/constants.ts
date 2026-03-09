import type { CanvasNodeEntityType } from "@/lib/types";
import {
  FolderKanban,
  Users,
  Building2,
  RefreshCw,
  Zap,
  BookOpen,
  FileText,
  StickyNote,
  type LucideIcon,
} from "lucide-react";

export const ENTITY_COLORS: Record<CanvasNodeEntityType, string> = {
  project: "#3b82f6",
  team_member: "#10b981",
  client: "#f59e0b",
  process: "#8b5cf6",
  activity: "#ec4899",
  resource: "#6366f1",
  meeting_note: "#14b8a6",
  note: "#94a3b8",
};

export const ENTITY_ICONS: Record<CanvasNodeEntityType, LucideIcon> = {
  project: FolderKanban,
  team_member: Users,
  client: Building2,
  process: RefreshCw,
  activity: Zap,
  resource: BookOpen,
  meeting_note: FileText,
  note: StickyNote,
};

export const ENTITY_LABELS: Record<CanvasNodeEntityType, string> = {
  project: "Project",
  team_member: "Team Member",
  client: "Client",
  process: "Process",
  activity: "Activity",
  resource: "Resource",
  meeting_note: "Meeting",
  note: "Sticky Note",
};
