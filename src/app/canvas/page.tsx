"use client";

import { useEffect, useState, useCallback } from "react";
import { canvases as api } from "@/lib/api";
import type { Canvas } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Map, Plus, Trash2, Globe } from "lucide-react";
import Link from "next/link";

export default function CanvasListPage() {
  const [items, setItems] = useState<Canvas[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.list();
      setItems(data as Canvas[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate() {
    if (!name.trim()) return;
    try {
      await api.create({ name: name.trim(), description: description.trim() || null });
      setName("");
      setDescription("");
      setDialogOpen(false);
      load();
    } catch {
      // ignore
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Canvas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visual maps of your entities and relationships
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/canvas/overview">
            <Button variant="outline">
              <Globe className="h-4 w-4 mr-1" />
              Overview
            </Button>
          </Link>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1" />
            New Canvas
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Map}
          title="No canvases yet"
          description="Create your first canvas to visually map your knowledge base."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((canvas) => (
            <Link key={canvas.id} href={`/canvas/workspace?id=${canvas.id}`}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle>{canvas.name}</CardTitle>
                  {canvas.description && (
                    <CardDescription>{canvas.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Updated {new Date(canvas.updated_at).toLocaleDateString()}
                    </span>
                    <DeleteDialog
                      title="Delete canvas"
                      description={`Are you sure you want to delete "${canvas.name}"?`}
                      onConfirm={async () => {
                        await api.delete(canvas.id);
                        load();
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Canvas</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="canvas-name">Name</Label>
              <Input
                id="canvas-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Project Overview"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="canvas-desc">Description (optional)</Label>
              <Textarea
                id="canvas-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this canvas about?"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCreate} disabled={!name.trim()}>
              Create Canvas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
