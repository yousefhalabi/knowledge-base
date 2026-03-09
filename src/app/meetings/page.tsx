"use client";

import { useEffect, useState, useCallback } from "react";
import { meetings as api, teamMembers as teamApi, projects as projectApi } from "@/lib/api";
import type { MeetingNote, TeamMember, Project } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { FileText, Plus, Pencil } from "lucide-react";
import { MeetingDialog } from "./meeting-dialog";

export default function MeetingsPage() {
  const [items, setItems] = useState<MeetingNote[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [projectList, setProjectList] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProject, setFilterProject] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MeetingNote | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = filterProject ? { project_id: Number(filterProject) } : undefined;
      const [data, memberData, projData] = await Promise.all([
        api.list(filters),
        teamApi.list(),
        projectApi.list(),
      ]);
      setItems(data as MeetingNote[]);
      setMembers(memberData as TeamMember[]);
      setProjectList(projData as Project[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, [filterProject]);

  useEffect(() => { load(); }, [load]);

  function projectName(id: number | null) {
    if (!id) return "-";
    return projectList.find((p) => p.id === id)?.name || "-";
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meetings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Notes and decisions</p>
        </div>
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          New Meeting Note
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Select value={filterProject} onValueChange={(v) => setFilterProject(v === "__all__" ? "" : v ?? "")}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All projects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All projects</SelectItem>
            {projectList.map((p) => (
              <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState icon={FileText} title="No meeting notes yet" description="Create your first meeting note to get started." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Project</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{m.title}</TableCell>
                <TableCell className="text-muted-foreground">{m.date}</TableCell>
                <TableCell className="text-muted-foreground">{projectName(m.project_id)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => { setEditing(m); setDialogOpen(true); }}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete meeting note"
                      description={`Are you sure you want to delete "${m.title}"?`}
                      onConfirm={async () => { await api.delete(m.id); load(); }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <MeetingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        meeting={editing}
        teamMembers={members}
        projects={projectList}
        onSaved={load}
      />
    </div>
  );
}
