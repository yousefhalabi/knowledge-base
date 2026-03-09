"use client";

import { useEffect, useState, useCallback } from "react";
import { clients as api, teamMembers as teamApi } from "@/lib/api";
import type { Client, TeamMember } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { Building2, Plus, Pencil } from "lucide-react";
import { ClientDialog } from "./client-dialog";

export default function ClientsPage() {
  const [items, setItems] = useState<Client[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [clientData, memberData] = await Promise.all([
        api.list(),
        teamApi.list(),
      ]);
      setItems(clientData as Client[]);
      setMembers(memberData as TeamMember[]);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function handleEdit(item: Client) {
    setEditing(item);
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

  function ownerName(id: number | null) {
    if (!id) return "-";
    const m = members.find((m) => m.id === id);
    return m ? m.name : "-";
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
          <p className="mt-1 text-sm text-muted-foreground">Client directory</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4" data-icon="inline-start" />
          Add Client
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <EmptyState icon={Building2} title="No clients yet" description="Add your first client to get started." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Primary Contact</TableHead>
              <TableHead>Relationship Owner</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="text-muted-foreground">{c.industry || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{c.primary_contact || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{ownerName(c.relationship_owner_id)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => handleEdit(c)}>
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <DeleteDialog
                      title="Delete client"
                      description={`Are you sure you want to delete "${c.name}"? This cannot be undone.`}
                      onConfirm={() => handleDelete(c.id)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ClientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        client={editing}
        teamMembers={members}
        onSaved={load}
      />
    </div>
  );
}
