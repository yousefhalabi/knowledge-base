"use client";

import { useEffect, useState } from "react";
import { activities as api } from "@/lib/api";
import type { Activity, ActivityCategory } from "@/lib/types";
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

const categories: ActivityCategory[] = ["Research", "Design", "Strategy", "Development"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity: Activity | null;
  onSaved: () => void;
}

export function ActivityDialog({ open, onOpenChange, activity, onSaved }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("Research");
  const [description, setDescription] = useState("");
  const [methodology, setMethodology] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activity) {
      setName(activity.name);
      setCategory(activity.category);
      setDescription(activity.description || "");
      setMethodology(activity.methodology || "");
    } else {
      setName("");
      setCategory("Research");
      setDescription("");
      setMethodology("");
    }
  }, [activity, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        name,
        category,
        description: description || null,
        methodology: methodology || null,
      };
      if (activity) {
        await api.update(activity.id, data);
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
          <DialogTitle>{activity ? "Edit Activity" : "New Activity"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="act-name">Activity Name *</Label>
              <Input id="act-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(v as ActivityCategory)}>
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
            <Label htmlFor="act-desc">Description</Label>
            <Textarea id="act-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="methodology">Methodology</Label>
            <Textarea id="methodology" value={methodology} onChange={(e) => setMethodology(e.target.value)} rows={4} placeholder="How the agency approaches this activity..." />
          </div>
          {activity && (
            <>
              <Separator />
              <AttachmentPanel entityType="activity" entityId={activity.id} />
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
