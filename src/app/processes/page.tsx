"use client";

import { useEffect, useState, useCallback } from "react";
import { processes as api, teamMembers as teamApi } from "@/lib/api";
import type { Process, ProcessCategory, TeamMember } from "@/lib/types";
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
import { RefreshCw, Plus, Pencil } from "lucide-react";
import { ProcessDialog } from "./process-dialog";

const categories: ProcessCategory[] = ["Research", "Design", "Development", "Strategy", "Operations"];

export default function ProcessesPage() {
  const [items, setItems] = useState<Process[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Process | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = filterCat ? { category: filterCat } : undefined;
      const [data, memberData] = await Promise.all([
        api.list(filters),
        teamApi.list(),
      ]);
      setItems(data as Process[]);
      setMembers(memberData as TeamMember[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, [filterCat]);

  useEffect(() => { load(); }, [load]);

  function ownerName(id: number | null) {
    if (!id) return "-";
    return members.find((m) => m.id === id)?.name || "-";
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Processes</h1>
          <p className="mt-1 text-sm text-muted-foreground">Workflows and procedures</p>
        </div>
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          New Process
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Select value={filterCat} onValueChange={(v) => setFilterCat(v === "__all__" ? "" : v ?? "")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState icon={RefreshCw} title="No processes yet" description="Create your first process to get started." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Last Reviewed</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell><Badge variant="secondary">{p.category}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{ownerName(p.owner_id)}</TableCell>
                <TableCell className="text-muted-foreground">{p.last_reviewed || "-"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(p); setDialogOpen(true); }}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete process"
                      description={`Are you sure you want to delete "${p.name}"?`}
                      onConfirm={async () => { await api.delete(p.id); load(); }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ProcessDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        process={editing}
        teamMembers={members}
        onSaved={load}
      />
    </div>
  );
}
