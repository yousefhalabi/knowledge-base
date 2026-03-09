"use client";

import { useEffect, useState } from "react";
import { links } from "@/lib/api";
import { ArrowUpRight } from "lucide-react";

interface BacklinksProps {
  entityType: string;
  entityId: number;
}

interface BacklinkEntry {
  source_type: string;
  source_id: number;
  source_field: string;
  title: string;
}

const entityTypeLabels: Record<string, string> = {
  project: "Project",
  process: "Process",
  activity: "Activity",
  resource: "Resource",
  meeting_note: "Meeting Note",
  team_member: "Team Member",
  client: "Client",
};

const routeMap: Record<string, string> = {
  project: "/projects",
  process: "/processes",
  activity: "/activities",
  resource: "/resources",
  meeting_note: "/meetings",
  team_member: "/team",
  client: "/clients",
};

export function Backlinks({ entityType, entityId }: BacklinksProps) {
  const [backlinks, setBacklinks] = useState<BacklinkEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    links.getBacklinks(entityType, entityId).then((data) => {
      if (!cancelled) {
        setBacklinks(data);
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [entityType, entityId]);

  if (loading) return null;
  if (backlinks.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <h3 className="text-sm font-semibold text-muted-foreground mb-2">
        Linked from ({backlinks.length})
      </h3>
      <ul className="space-y-1">
        {backlinks.map((bl, i) => (
          <li key={`${bl.source_type}-${bl.source_id}-${i}`}>
            <a
              href={`${routeMap[bl.source_type] || "/"}/${bl.source_id}`}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent/50 transition-colors group"
            >
              <span className="inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium bg-muted text-muted-foreground">
                {entityTypeLabels[bl.source_type] || bl.source_type}
              </span>
              <span className="font-medium group-hover:underline">{bl.title}</span>
              <ArrowUpRight className="ml-auto h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
