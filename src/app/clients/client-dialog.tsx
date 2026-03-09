"use client";

import { useEffect, useState } from "react";
import { clients as api } from "@/lib/api";
import type { Client, TeamMember } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AttachmentPanel } from "@/components/shared/attachment-panel";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: Client | null;
  teamMembers: TeamMember[];
  onSaved: () => void;
}

export function ClientDialog({ open, onOpenChange, client, teamMembers, onSaved }: Props) {
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [primaryContact, setPrimaryContact] = useState("");
  const [ownerId, setOwnerId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (client) {
      setName(client.name);
      setIndustry(client.industry || "");
      setPrimaryContact(client.primary_contact || "");
      setOwnerId(client.relationship_owner_id?.toString() || "");
      setNotes(client.notes || "");
    } else {
      setName("");
      setIndustry("");
      setPrimaryContact("");
      setOwnerId("");
      setNotes("");
    }
  }, [client, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name,
        industry: industry || null,
        primary_contact: primaryContact || null,
        relationship_owner_id: ownerId ? Number(ownerId) : null,
        notes: notes || null,
      };
      if (client) {
        await api.update(client.id, data);
      } else {
        await api.create(data);
      }
      onOpenChange(false);
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{client ? "Edit Client" : "Add Client"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client-name">Client Name *</Label>
              <Input id="client-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Input id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="primary-contact">Primary Contact</Label>
              <Input id="primary-contact" value={primaryContact} onChange={(e) => setPrimaryContact(e.target.value)} placeholder="Name, email, phone" />
            </div>
            <div className="space-y-2">
              <Label>Relationship Owner</Label>
              <Select value={ownerId} onValueChange={(v) => setOwnerId(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {teamMembers.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="client-notes">Notes</Label>
            <Textarea id="client-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          {client && (
            <>
              <Separator />
              <AttachmentPanel entityType="client" entityId={client.id} />
            </>
          )}
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
