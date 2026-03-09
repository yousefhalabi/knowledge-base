"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { CanvasNodeEntityType } from "@/lib/types";
import { ENTITY_COLORS, ENTITY_ICONS, ENTITY_LABELS } from "./constants";

export interface EntityNodeData {
  entityType: CanvasNodeEntityType;
  entityId: number | null;
  label: string;
  subtitle?: string;
  dbNodeId: number;
  [key: string]: unknown;
}

function EntityNodeComponent({ data, selected }: NodeProps) {
  const d = data as unknown as EntityNodeData;
  const color = ENTITY_COLORS[d.entityType] || "#94a3b8";
  const Icon = ENTITY_ICONS[d.entityType];
  const typeLabel = ENTITY_LABELS[d.entityType];

  return (
    <div
      className={`relative w-[200px] rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow ${
        selected ? "ring-2 ring-primary shadow-md" : ""
      }`}
      style={{ borderLeftWidth: 4, borderLeftColor: color }}
    >
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />

      <div className="p-3">
        <div className="flex items-center gap-2 mb-1">
          {Icon && <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} />}
          <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color }}>
            {typeLabel}
          </span>
        </div>
        <p className="text-sm font-medium leading-tight truncate">{d.label}</p>
        {d.subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{d.subtitle}</p>
        )}
      </div>
    </div>
  );
}

export const EntityNode = memo(EntityNodeComponent);
