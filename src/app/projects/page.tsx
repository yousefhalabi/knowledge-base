"use client";

import { useEffect, useState, useCallback } from "react";
import { projects as api, teamMembers as teamApi, clients as clientApi } from "@/lib/api";
import type { Project, ProjectStatus, TeamMember, Client } from "@/lib/types";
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
import { FolderKanban, Plus, Pencil } from "lucide-react";
import { ProjectDialog } from "./project-dialog";

const statuses: ProjectStatus[] = ["Active", "Completed", "On Hold", "Archived"];

const statusVariant: Record<ProjectStatus, "default" | "secondary" | "outline"> = {
  Active: "default",
  Completed: "secondary",
  "On Hold": "outline",
  Archived: "outline",
};

export default function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [clientList, setClientList] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = filterStatus ? { status: filterStatus } : undefined;
      const [projectData, memberData, clientData] = await Promise.all([
        api.list(filters),
        teamApi.list(),
        clientApi.list(),
      ]);
      setItems(projectData as Project[]);
      setMembers(memberData as TeamMember[]);
      setClientList(clientData as Client[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  function clientName(id: number | null) {
    if (!id) return "-";
    return clientList.find((c) => c.id === id)?.name || "-";
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">Client projects and case studies</p>
        </div>
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          New Project
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v === "__all__" ? "" : v ?? "")}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project to get started." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>End</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-muted-foreground">{clientName(p.client_id)}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{p.start_date || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{p.end_date || "-"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(p); setDialogOpen(true); }}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete project"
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

      <ProjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        project={editing}
        clients={clientList}
        teamMembers={members}
        onSaved={load}
      />
    </div>
  );
}
