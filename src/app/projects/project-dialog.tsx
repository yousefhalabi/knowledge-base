"use client";

import { useEffect, useState } from "react";
import { projects as api } from "@/lib/api";
import type { Project, ProjectStatus, TeamMember, Client } from "@/lib/types";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { AttachmentPanel } from "@/components/shared/attachment-panel";

const statuses: ProjectStatus[] = ["Active", "Completed", "On Hold", "Archived"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  clients: Client[];
  teamMembers: TeamMember[];
  onSaved: () => void;
}

export function ProjectDialog({ open, onOpenChange, project, clients, teamMembers, onSaved }: Props) {
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("Active");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [lessonsLearned, setLessonsLearned] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setClientId(project.client_id?.toString() || "");
      setStatus(project.status);
      setStartDate(project.start_date || "");
      setEndDate(project.end_date || "");
      setDescription(project.description || "");
      setDeliverables(project.deliverables || "");
      setOutcomes(project.outcomes || "");
      setLessonsLearned(project.lessons_learned || "");
      setSelectedMembers([]);
    } else {
      setName("");
      setClientId("");
      setStatus("Active");
      setStartDate("");
      setEndDate("");
      setDescription("");
      setDeliverables("");
      setOutcomes("");
      setLessonsLearned("");
      setSelectedMembers([]);
    }
  }, [project, open]);

  function toggleMember(id: number) {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name,
        client_id: clientId ? Number(clientId) : null,
        status,
        start_date: startDate || null,
        end_date: endDate || null,
        description: description || null,
        deliverables: deliverables || null,
        outcomes: outcomes || null,
        lessons_learned: lessonsLearned || null,
      };
      if (project) {
        await api.update(project.id, data);
        if (selectedMembers.length > 0) {
          await api.setTeamMembers(project.id, selectedMembers);
        }
      } else {
        const created = (await api.create(data)) as Project;
        if (selectedMembers.length > 0) {
          await api.setTeamMembers(created.id, selectedMembers);
        }
      }
      onOpenChange(false);
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{project ? "Edit Project" : "New Project"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="proj-name">Project Name *</Label>
              <Input id="proj-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Client</Label>
              <Select value={clientId} onValueChange={(v) => setClientId(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => v && setStatus(v as ProjectStatus)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-desc">Description</Label>
            <Textarea id="proj-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deliverables">Deliverables</Label>
            <Textarea id="deliverables" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} rows={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="outcomes">Outcomes</Label>
            <Textarea id="outcomes" value={outcomes} onChange={(e) => setOutcomes(e.target.value)} rows={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lessons">Lessons Learned</Label>
            <Textarea id="lessons" value={lessonsLearned} onChange={(e) => setLessonsLearned(e.target.value)} rows={2} />
          </div>

          <div className="space-y-2">
            <Label>Team Members</Label>
            <div className="max-h-36 overflow-y-auto rounded-md border border-input p-2 space-y-1">
              {teamMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2 text-center">No team members available</p>
              ) : (
                teamMembers.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer">
                    <Checkbox
                      checked={selectedMembers.includes(m.id)}
                      onCheckedChange={() => toggleMember(m.id)}
                    />
                    {m.name}
                    <span className="text-muted-foreground">({m.role})</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {project && (
            <>
              <Separator />
              <AttachmentPanel entityType="project" entityId={project.id} />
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
