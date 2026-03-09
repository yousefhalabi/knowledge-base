"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LayoutGrid,
  Waypoints,
  Frame,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";

interface CanvasToolbarProps {
  canvasName: string;
  onNameChange: (name: string) => void;
  onAutoLayout: () => void;
  onAutoConnect: () => void;
  onAddFrame: () => void;
}

export function CanvasToolbar({
  canvasName,
  onNameChange,
  onAutoLayout,
  onAutoConnect,
  onAddFrame,
}: CanvasToolbarProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(canvasName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(canvasName);
  }, [canvasName]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function commitName() {
    setEditing(false);
    const trimmed = name.trim();
    if (trimmed && trimmed !== canvasName) {
      onNameChange(trimmed);
    } else {
      setName(canvasName);
    }
  }

  return (
    <div className="flex h-12 items-center gap-2 border-b border-border bg-background px-3">
      <Link href="/canvas">
        <Button variant="ghost" size="icon-sm">
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </Link>

      {editing ? (
        <Input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitName();
            if (e.key === "Escape") {
              setName(canvasName);
              setEditing(false);
            }
          }}
          className="h-7 w-56 text-sm font-semibold"
        />
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="rounded px-2 py-1 text-sm font-semibold hover:bg-muted transition-colors"
        >
          {canvasName}
        </button>
      )}

      <div className="ml-auto flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={onAutoLayout}>
          <LayoutGrid className="h-3.5 w-3.5" data-icon="inline-start" />
          Auto Layout
        </Button>
        <Button variant="outline" size="sm" onClick={onAutoConnect}>
          <Waypoints className="h-3.5 w-3.5" data-icon="inline-start" />
          Auto Connect
        </Button>
        <Button variant="outline" size="sm" onClick={onAddFrame}>
          <Frame className="h-3.5 w-3.5" data-icon="inline-start" />
          Add Frame
        </Button>
      </div>
    </div>
  );
}
