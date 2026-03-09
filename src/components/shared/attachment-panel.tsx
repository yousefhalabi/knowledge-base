"use client";

import { useEffect, useState, useCallback } from "react";
import { fileAttachments, type AttachmentInfo } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "./delete-dialog";
import { Paperclip, Upload, FileText, Image, File, Download } from "lucide-react";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) return <Image className="h-4 w-4 text-blue-500" />;
  if (mimeType === "application/pdf") return <FileText className="h-4 w-4 text-red-500" />;
  return <File className="h-4 w-4 text-muted-foreground" />;
}

function ImagePreview({ attachment }: { attachment: AttachmentInfo }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fileAttachments.readFile(attachment.id).then((result) => {
      if (!cancelled) {
        setSrc(`data:${result.mime_type};base64,${result.data}`);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [attachment.id]);

  if (!src) return null;
  return (
    <img
      src={src}
      alt={attachment.original_name}
      className="mt-1 max-h-32 rounded border border-border object-contain"
    />
  );
}

interface Props {
  entityType: string;
  entityId: number;
}

export function AttachmentPanel({ entityType, entityId }: Props) {
  const [items, setItems] = useState<AttachmentInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fileAttachments.list(entityType, entityId);
      setItems(data);
    } catch {
      // API not available
    } finally {
      setLoading(false);
    }
  }, [entityType, entityId]);

  useEffect(() => { load(); }, [load]);

  async function handleUpload() {
    try {
      await fileAttachments.upload(entityType, entityId);
      load();
    } catch {
      // cancelled or error
    }
  }

  async function handleDelete(id: number) {
    await fileAttachments.delete(id);
    load();
  }

  async function handleDownload(att: AttachmentInfo) {
    try {
      const result = await fileAttachments.readFile(att.id);
      const byteChars = atob(result.data);
      const byteArray = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteArray[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteArray], { type: result.mime_type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.original_name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // error
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Paperclip className="h-4 w-4" />
          Attachments
          {items.length > 0 && (
            <span className="text-muted-foreground">({items.length})</span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={handleUpload}>
          <Upload className="h-3.5 w-3.5" data-icon="inline-start" />
          Upload
        </Button>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Loading...</div>
      ) : items.length === 0 ? (
        <div className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          No attachments. Click Upload to add files.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((att) => (
            <div
              key={att.id}
              className="rounded-md border border-border p-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <FileIcon mimeType={att.mime_type} />
                  <span className="truncate text-sm font-medium">{att.original_name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatSize(att.size)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon-xs" onClick={() => handleDownload(att)}>
                    <Download className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                  <DeleteDialog
                    title="Delete attachment"
                    description={`Are you sure you want to delete "${att.original_name}"?`}
                    onConfirm={() => handleDelete(att.id)}
                  />
                </div>
              </div>
              {att.mime_type.startsWith("image/") && <ImagePreview attachment={att} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
