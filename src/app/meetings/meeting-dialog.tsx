"use client";

import { useEffect, useState } from "react";
import { meetings as api } from "@/lib/api";
import type { MeetingNote, TeamMember, Project } from "@/lib/types";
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

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meeting: MeetingNote | null;
  teamMembers: TeamMember[];
  projects: Project[];
  onSaved: () => void;
}

export function MeetingDialog({ open, onOpenChange, meeting, teamMembers, projects, onSaved }: Props) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [projectId, setProjectId] = useState("");
  const [notes, setNotes] = useState("");
  const [decisions, setDecisions] = useState("");
  const [actionItems, setActionItems] = useState("");
  const [attendees, setAttendees] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (meeting) {
      setTitle(meeting.title);
      setDate(meeting.date);
      setProjectId(meeting.project_id?.toString() || "");
      setNotes(meeting.notes || "");
      setDecisions(meeting.decisions || "");
      setActionItems(meeting.action_items ? JSON.parse(meeting.action_items).join("\n") : "");
      setAttendees([]);
    } else {
      setTitle("");
      setDate(new Date().toISOString().slice(0, 10));
      setProjectId("");
      setNotes("");
      setDecisions("");
      setActionItems("");
      setAttendees([]);
    }
  }, [meeting, open]);

  function toggleAttendee(id: number) {
    setAttendees((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        title,
        date,
        project_id: projectId ? Number(projectId) : null,
        notes: notes || null,
        decisions: decisions || null,
        action_items: actionItems ? JSON.stringify(actionItems.split("\n").map((i) => i.trim()).filter(Boolean)) : null,
      };
      if (meeting) {
        await api.update(meeting.id, data);
        if (attendees.length > 0) {
          await api.setAttendees(meeting.id, attendees);
        }
      } else {
        const created = (await api.create(data)) as MeetingNote;
        if (attendees.length > 0) {
          await api.setAttendees(created.id, attendees);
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
          <DialogTitle>{meeting ? "Edit Meeting Note" : "New Meeting Note"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="meeting-title">Title *</Label>
              <Input id="meeting-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="meeting-date">Date *</Label>
              <Input id="meeting-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Project</Label>
            <Select value={projectId} onValueChange={(v) => setProjectId(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="meeting-notes">Notes</Label>
            <Textarea id="meeting-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meeting-decisions">Decisions</Label>
            <Textarea id="meeting-decisions" value={decisions} onChange={(e) => setDecisions(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="action-items">Action Items (one per line)</Label>
            <Textarea id="action-items" value={actionItems} onChange={(e) => setActionItems(e.target.value)} rows={3} placeholder="Follow up with client&#10;Update design spec&#10;Schedule review" />
          </div>

          <div className="space-y-2">
            <Label>Attendees</Label>
            <div className="max-h-36 overflow-y-auto rounded-md border border-input p-2 space-y-1">
              {teamMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2 text-center">No team members available</p>
              ) : (
                teamMembers.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer">
                    <Checkbox
                      checked={attendees.includes(m.id)}
                      onCheckedChange={() => toggleAttendee(m.id)}
                    />
                    {m.name}
                  </label>
                ))
              )}
            </div>
          </div>

          {meeting && (
            <>
              <Separator />
              <AttachmentPanel entityType="meeting_note" entityId={meeting.id} />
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
