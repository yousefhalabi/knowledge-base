"use client";

import { useEffect, useState, useCallback } from "react";
import { teamMembers as api } from "@/lib/api";
import type { TeamMember, Department, Availability } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { Users, Plus, Pencil } from "lucide-react";
import { TeamMemberDialog } from "./team-member-dialog";

const departments: Department[] = ["Design", "Research", "Development", "Strategy", "Operations", "Leadership"];

const availabilityColor: Record<Availability, "default" | "secondary" | "outline"> = {
  Available: "default",
  Busy: "secondary",
  "On Leave": "outline",
};

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = filterDept ? { department: filterDept } : undefined;
      const data = await api.list(filters);
      setMembers(data as TeamMember[]);
    } catch {
      // API not available (non-Electron)
    } finally {
      setLoading(false);
    }
  }, [filterDept]);

  useEffect(() => { load(); }, [load]);

  function handleEdit(member: TeamMember) {
    setEditing(member);
    setDialogOpen(true);
  }

  function handleCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  async function handleDelete(id: number) {
    await api.delete(id);
    load();
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            People and roles
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          Add Member
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Select value={filterDept} onValueChange={(val) => setFilterDept(val === "__all__" ? "" : val ?? "")}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All departments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No team members yet"
          description="Add your first team member to get started."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Availability</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{m.name}</TableCell>
                <TableCell>{m.role}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{m.department}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={availabilityColor[m.availability]}>
                    {m.availability}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{m.contact || "-"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(m)}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete team member"
                      description={`Are you sure you want to delete "${m.name}"? This cannot be undone.`}
                      onConfirm={() => handleDelete(m.id)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <TeamMemberDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        member={editing}
        onSaved={load}
      />
    </div>
  );
}
