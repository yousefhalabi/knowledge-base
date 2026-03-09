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
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DetailPanelProps {
  entityType: CanvasNodeEntityType;
  entityId: number | null;
  nodeLabel: string;
  onClose: () => void;
}

function getApi(type: CanvasNodeEntityType) {
  switch (type) {
    case "project": return projectsApi;
    case "team_member": return teamApi;
    case "client": return clientsApi;
    case "process": return processesApi;
    case "activity": return activitiesApi;
    case "resource": return resourcesApi;
    case "meeting_note": return meetingsApi;
    default: return null;
  }
}

function renderValue(v: unknown): React.ReactNode {
  if (Array.isArray(v)) {
    if (v.length === 0) return <span className="text-muted-foreground">None</span>;
    // Array of objects (e.g. team members, processes)
    if (typeof v[0] === "object" && v[0] !== null) {
      return (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {v.map((item, i) => {
            const obj = item as Record<string, unknown>;
            const label = (obj.name || obj.title || obj.label || `Item ${i + 1}`) as string;
            const sub = (obj.role || obj.category || obj.type || obj.department || "") as string;
            return (
              <div
                key={i}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs"
              >
                <span className="font-medium">{label}</span>
                {sub && <span className="text-muted-foreground">· {sub}</span>}
              </div>
            );
          })}
        </div>
      );
    }
    // Array of primitives
    return v.join(", ");
  }
  if (typeof v === "object" && v !== null) {
    const obj = v as Record<string, unknown>;
    const label = (obj.name || obj.title || obj.label) as string | undefined;
    if (label) return label;
    return JSON.stringify(v, null, 2);
  }
  return String(v);
}

function renderFields(data: Record<string, unknown>) {
  const skip = new Set(["id", "created_at", "updated_at"]);
  return Object.entries(data)
    .filter(([k, v]) => !skip.has(k) && v != null && v !== "")
    .map(([k, v]) => (
      <div key={k} className="mb-3">
        <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-0.5">
          {k.replace(/_/g, " ")}
        </dt>
        <dd className="text-sm text-foreground whitespace-pre-wrap break-words">
          {renderValue(v)}
        </dd>
      </div>
    ));
}

export function DetailPanel({ entityType, entityId, nodeLabel, onClose }: DetailPanelProps) {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  const color = ENTITY_COLORS[entityType];
  const Icon = ENTITY_ICONS[entityType];

  useEffect(() => {
    async function load() {
      if (!entityId || entityType === "note") {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const api = getApi(entityType);
        if (api) {
          const result = await api.get(entityId);
          setData(result as Record<string, unknown>);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [entityType, entityId]);

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-background">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <div
          className="flex h-6 w-6 items-center justify-center rounded"
          style={{ backgroundColor: color + "20" }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color }}>
            {ENTITY_LABELS[entityType]}
          </p>
          <p className="text-sm font-medium truncate">{nodeLabel}</p>
        </div>
        <Button variant="ghost" size="icon-xs" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <p className="text-xs text-muted-foreground">Loading...</p>
        ) : entityType === "note" ? (
          <p className="text-sm text-muted-foreground">Sticky note — no linked entity.</p>
        ) : !data ? (
          <p className="text-sm text-muted-foreground">Entity not found.</p>
        ) : (
          <dl>{renderFields(data)}</dl>
        )}
      </div>
    </div>
  );
}
