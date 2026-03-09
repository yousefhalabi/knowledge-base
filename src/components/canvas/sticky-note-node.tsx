"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

export interface StickyNoteNodeData {
  label: string;
  content?: string;
  dbNodeId: number;
  [key: string]: unknown;
}

function StickyNoteNodeComponent({ data, selected }: NodeProps) {
  const d = data as unknown as StickyNoteNodeData;

  return (
    <div
      className={`w-[180px] min-h-[100px] rounded-md bg-yellow-100 dark:bg-yellow-900/40 border border-yellow-300 dark:border-yellow-700 p-3 shadow-sm ${
        selected ? "ring-2 ring-primary" : ""
      }`}
    >
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-muted-foreground/40 !border-none" />

      <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">{d.label}</p>
      {d.content && (
        <p className="text-xs text-yellow-800/70 dark:text-yellow-200/70 mt-1 whitespace-pre-wrap">{d.content}</p>
      )}
    </div>
  );
}

export const StickyNoteNode = memo(StickyNoteNodeComponent);
