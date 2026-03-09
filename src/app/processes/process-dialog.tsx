"use client";

import { useEffect, useState } from "react";
import { processes as api } from "@/lib/api";
import type { Process, ProcessCategory, TeamMember } from "@/lib/types";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AttachmentPanel } from "@/components/shared/attachment-panel";

const categories: ProcessCategory[] = ["Research", "Design", "Development", "Strategy", "Operations"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  process: Process | null;
  teamMembers: TeamMember[];
  onSaved: () => void;
}

export function ProcessDialog({ open, onOpenChange, process, teamMembers, onSaved }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProcessCategory>("Research");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState("");
  const [toolsUsed, setToolsUsed] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [lastReviewed, setLastReviewed] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (process) {
      setName(process.name);
      setCategory(process.category);
      setDescription(process.description || "");
      setSteps(process.steps || "");
      setToolsUsed(process.tools_used ? JSON.parse(process.tools_used).join(", ") : "");
      setOwnerId(process.owner_id?.toString() || "");
      setLastReviewed(process.last_reviewed || "");
    } else {
      setName("");
      setCategory("Research");
      setDescription("");
      setSteps("");
      setToolsUsed("");
      setOwnerId("");
      setLastReviewed("");
    }
  }, [process, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name,
        category,
        description: description || null,
        steps: steps || null,
        templates: null,
        tools_used: toolsUsed ? JSON.stringify(toolsUsed.split(",").map((t) => t.trim()).filter(Boolean)) : null,
        owner_id: ownerId ? Number(ownerId) : null,
        last_reviewed: lastReviewed || null,
      };
      if (process) {
        await api.update(process.id, data);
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
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{process ? "Edit Process" : "New Process"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="proc-name">Process Name *</Label>
              <Input id="proc-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(v as ProcessCategory)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="proc-desc">Description</Label>
            <Textarea id="proc-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proc-steps">Steps</Label>
            <Textarea id="proc-steps" value={steps} onChange={(e) => setSteps(e.target.value)} rows={4} placeholder="Step-by-step instructions..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tools">Tools Used (comma-separated)</Label>
            <Input id="tools" value={toolsUsed} onChange={(e) => setToolsUsed(e.target.value)} placeholder="Figma, Miro, Jira" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Owner</Label>
              <Select value={ownerId} onValueChange={(v) => setOwnerId(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select owner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {teamMembers.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="last-reviewed">Last Reviewed</Label>
              <Input id="last-reviewed" type="date" value={lastReviewed} onChange={(e) => setLastReviewed(e.target.value)} />
            </div>
          </div>
          {process && (
            <>
              <Separator />
              <AttachmentPanel entityType="process" entityId={process.id} />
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
