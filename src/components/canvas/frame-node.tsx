"use client";

import { memo } from "react";
import { type NodeProps, NodeResizer } from "@xyflow/react";

export interface FrameNodeData {
  label: string;
  color: string;
  dbFrameId: number;
  [key: string]: unknown;
}

function FrameNodeComponent({ data, selected }: NodeProps) {
  const d = data as unknown as FrameNodeData;
  const color = d.color || "#475569";

  return (
    <>
      <NodeResizer
        minWidth={200}
        minHeight={150}
        isVisible={selected}
        lineClassName="!border-primary"
        handleClassName="!w-2 !h-2 !bg-primary !border-none"
      />
      <div
        className="h-full w-full rounded-lg border-2 border-dashed p-3"
        style={{
          borderColor: color + "60",
          backgroundColor: color + "08",
        }}
      >
        <span
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color }}
        >
          {d.label || "Frame"}
        </span>
      </div>
    </>
  );
}

export const FrameNode = memo(FrameNodeComponent);
