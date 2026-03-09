"use client";

import { useEffect, useState, useCallback } from "react";
import { resources as api } from "@/lib/api";
import type { Resource, ResourceType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { BookOpen, Plus, Pencil } from "lucide-react";
import { ResourceDialog } from "./resource-dialog";

const resourceTypes: ResourceType[] = ["Template", "Style Guide", "Onboarding Guide", "Proposal", "Pitch Deck", "Brand Guidelines", "Other"];

export default function ResourcesPage() {
  const [items, setItems] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = filterType ? { type: filterType } : undefined;
      const data = await api.list(filters);
      setItems(data as Resource[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Resources</h1>
          <p className="mt-1 text-sm text-muted-foreground">Templates, guides, and assets</p>
        </div>
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          New Resource
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Select value={filterType} onValueChange={(v) => setFilterType(v === "__all__" ? "" : v ?? "")}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All types</SelectItem>
            {resourceTypes.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState icon={BookOpen} title="No resources yet" description="Add your first resource to get started." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.title}</TableCell>
                <TableCell><Badge variant="secondary">{r.type}</Badge></TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.description || "-"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(r); setDialogOpen(true); }}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete resource"
                      description={`Are you sure you want to delete "${r.title}"?`}
                      onConfirm={async () => { await api.delete(r.id); load(); }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ResourceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        resource={editing}
        onSaved={load}
      />
    </div>
  );
}
