"use client";

import { useEffect, useState } from "react";
import { resources as api } from "@/lib/api";
import type { Resource, ResourceType } from "@/lib/types";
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

const resourceTypes: ResourceType[] = ["Template", "Style Guide", "Onboarding Guide", "Proposal", "Pitch Deck", "Brand Guidelines", "Other"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: Resource | null;
  onSaved: () => void;
}

export function ResourceDialog({ open, onOpenChange, resource, onSaved }: Props) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ResourceType>("Template");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (resource) {
      setTitle(resource.title);
      setType(resource.type);
      setDescription(resource.description || "");
      setContent(resource.content || "");
    } else {
      setTitle("");
      setType("Template");
      setDescription("");
      setContent("");
    }
  }, [resource, open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        title,
        type,
        description: description || null,
        content: content || null,
      };
      if (resource) {
        await api.update(resource.id, data);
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
          <DialogTitle>{resource ? "Edit Resource" : "New Resource"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="res-title">Title *</Label>
              <Input id="res-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Type *</Label>
              <Select value={type} onValueChange={(v) => v && setType(v as ResourceType)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypes.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="res-desc">Description</Label>
            <Textarea id="res-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="res-content">Content</Label>
            <Textarea id="res-content" value={content} onChange={(e) => setContent(e.target.value)} rows={6} placeholder="Resource content..." />
          </div>
          {resource && (
            <>
              <Separator />
              <AttachmentPanel entityType="resource" entityId={resource.id} />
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
