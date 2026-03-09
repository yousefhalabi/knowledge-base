"use client";

import { useEffect, useState } from "react";
import {
  projects as projectsApi,
  teamMembers as teamApi,
  clients as clientsApi,
  processes as processesApi,
  activities as activitiesApi,
  resources as resourcesApi,
  meetings as meetingsApi,
} from "@/lib/api";
import type { CanvasNodeEntityType } from "@/lib/types";
import { ENTITY_COLORS, ENTITY_ICONS, ENTITY_LABELS } from "./constants";
import { StickyNote, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EntityItem {
  id: number;
  name: string;
  subtitle?: string;
}

type EntitySection = {
  type: CanvasNodeEntityType;
  items: EntityItem[];
};

interface EntitySidebarProps {
  onAddNode: (entityType: CanvasNodeEntityType, entityId: number | null, label: string, subtitle?: string) => void;
  onAddStickyNote: () => void;
}

function getEntityName(entity: Record<string, unknown>): string {
  return (entity.name || entity.title || "Untitled") as string;
}

function getEntitySubtitle(type: CanvasNodeEntityType, entity: Record<string, unknown>): string | undefined {
  switch (type) {
    case "project": return entity.status as string | undefined;
    case "team_member": return entity.role as string | undefined;
    case "client": return entity.industry as string | undefined;
    case "process": return entity.category as string | undefined;
    case "activity": return entity.category as string | undefined;
    case "resource": return entity.type as string | undefined;
    case "meeting_note": return entity.date as string | undefined;
    default: return undefined;
  }
}

const ENTITY_TYPES: CanvasNodeEntityType[] = [
  "project",
  "team_member",
  "client",
  "process",
  "activity",
  "resource",
  "meeting_note",
];

export function EntitySidebar({ onAddNode, onAddStickyNote }: EntitySidebarProps) {
  const [sections, setSections] = useState<EntitySection[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["project"]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [prj, tm, cl, pr, act, res, mtg] = await Promise.all([
          projectsApi.list(),
          teamApi.list(),
          clientsApi.list(),
          processesApi.list(),
          activitiesApi.list(),
          resourcesApi.list(),
          meetingsApi.list(),
        ]);

        const raw: [CanvasNodeEntityType, unknown[]][] = [
          ["project", prj],
          ["team_member", tm],
          ["client", cl],
          ["process", pr],
          ["activity", act],
          ["resource", res],
          ["meeting_note", mtg],
        ];

        setSections(
          raw.map(([type, items]) => ({
            type,
            items: (items as Record<string, unknown>[]).map((e) => ({
              id: e.id as number,
              name: getEntityName(e),
              subtitle: getEntitySubtitle(type, e),
            })),
          }))
        );
      } catch {
        // API not available
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function toggle(type: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  return (
    <div className="flex h-full w-56 flex-col border-r border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Entities
        </span>
        <Button variant="ghost" size="icon-xs" onClick={onAddStickyNote} title="Add Sticky Note">
          <StickyNote className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="p-3 text-xs text-muted-foreground">Loading...</p>
        ) : (
          sections.map((section) => {
            const Icon = ENTITY_ICONS[section.type];
            const color = ENTITY_COLORS[section.type];
            const isExpanded = expanded.has(section.type);

            return (
              <div key={section.type}>
                <button
                  onClick={() => toggle(section.type)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-muted/50 transition-colors"
                >
                  <ChevronRight
                    className={cn(
                      "h-3 w-3 text-muted-foreground transition-transform",
                      isExpanded && "rotate-90"
                    )}
                  />
                  <Icon className="h-3.5 w-3.5" style={{ color }} />
                  <span>{ENTITY_LABELS[section.type]}</span>
                  <span className="ml-auto text-muted-foreground">
                    {section.items.length}
                  </span>
                </button>

                {isExpanded && (
                  <div className="pb-1">
                    {section.items.length === 0 ? (
                      <p className="px-8 py-1 text-xs text-muted-foreground">None</p>
                    ) : (
                      section.items.map((item) => (
                        <button
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              "application/canvas-entity",
                              JSON.stringify({
                                entityType: section.type,
                                entityId: item.id,
                                label: item.name,
                                subtitle: item.subtitle,
                              })
                            );
                            e.dataTransfer.effectAllowed = "move";
                          }}
                          onClick={() =>
                            onAddNode(section.type, item.id, item.name, item.subtitle)
                          }
                          className="flex w-full items-center gap-2 px-8 py-1.5 text-left text-xs hover:bg-muted/50 transition-colors cursor-grab active:cursor-grabbing"
                          style={{ borderLeft: `2px solid ${color}` }}
                        >
                          <span className="truncate">{item.name}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
