"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ReactFlow,
  Background,
  MiniMap,
  Controls,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
  BackgroundVariant,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import {
  projects as projectsApi,
  teamMembers as teamApi,
  clients as clientsApi,
  processes as processesApi,
  activities as activitiesApi,
  resources as resourcesApi,
  meetings as meetingsApi,
} from "@/lib/api";
import type { CanvasNodeEntityType } from "@/lib/types";
import {
  EntityNode,
  FrameNode,
  StickyNoteNode,
  DetailPanel,
  ENTITY_COLORS,
  ENTITY_LABELS,
} from "@/components/canvas";
import type { EntityNodeData } from "@/components/canvas/entity-node";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";

const nodeTypes = {
  entity: EntityNode,
  frame: FrameNode,
  stickyNote: StickyNoteNode,
};

interface EntityItem {
  id: number;
  name: string;
  subtitle?: string;
  // relationship fields
  client_id?: number;
  team_members?: { id: number }[];
  processes?: { id: number }[];
  project_id?: number;
  owner_id?: number;
  attendees?: { id: number }[];
}

const SECTION_ORDER: CanvasNodeEntityType[] = [
  "client",
  "project",
  "team_member",
  "process",
  "activity",
  "resource",
  "meeting_note",
];

// Layout config
const NODE_W = 210;
const NODE_H = 80;
const NODE_GAP_X = 30;
const NODE_GAP_Y = 24;
const FRAME_PAD = 40;
const FRAME_GAP = 60;
const COLS_PER_ROW = 4;

function getName(e: Record<string, unknown>): string {
  return (e.name || e.title || "Untitled") as string;
}

function getSubtitle(type: CanvasNodeEntityType, e: Record<string, unknown>): string | undefined {
  switch (type) {
    case "project": return (e.status || e.client_name) as string | undefined;
    case "team_member": return e.role as string | undefined;
    case "client": return e.industry as string | undefined;
    case "process": return e.category as string | undefined;
    case "activity": return e.category as string | undefined;
    case "resource": return e.type as string | undefined;
    case "meeting_note": return e.date as string | undefined;
    default: return undefined;
  }
}

export default function OverviewCanvas() {
  const router = useRouter();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<{
    entityType: CanvasNodeEntityType;
    entityId: number | null;
    label: string;
  } | null>(null);
  const rfInstance = useRef<ReactFlowInstance | null>(null);

  const buildOverview = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all entities — use get() for projects and meetings to get relationships
      const [projList, teamList, clientList, procList, actList, resList, mtgList] =
        await Promise.all([
          projectsApi.list(),
          teamApi.list(),
          clientsApi.list(),
          processesApi.list(),
          activitiesApi.list(),
          resourcesApi.list(),
          meetingsApi.list(),
        ]);

      // Fetch full details for projects and meetings (to get relationships)
      const projDetails = await Promise.all(
        (projList as { id: number }[]).map((p) => projectsApi.get(p.id))
      );
      const mtgDetails = await Promise.all(
        (mtgList as { id: number }[]).map((m) => meetingsApi.get(m.id))
      );

      const sections: { type: CanvasNodeEntityType; items: EntityItem[] }[] = [
        {
          type: "client",
          items: (clientList as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("client", e),
          })),
        },
        {
          type: "project",
          items: (projDetails as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("project", e),
            client_id: e.client_id as number | undefined,
            team_members: e.team_members as { id: number }[] | undefined,
            processes: e.processes as { id: number }[] | undefined,
          })),
        },
        {
          type: "team_member",
          items: (teamList as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("team_member", e),
          })),
        },
        {
          type: "process",
          items: (procList as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("process", e),
            owner_id: e.owner_id as number | undefined,
          })),
        },
        {
          type: "activity",
          items: (actList as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("activity", e),
          })),
        },
        {
          type: "resource",
          items: (resList as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("resource", e),
          })),
        },
        {
          type: "meeting_note",
          items: (mtgDetails as Record<string, unknown>[]).map((e) => ({
            id: e.id as number,
            name: getName(e),
            subtitle: getSubtitle("meeting_note", e),
            project_id: e.project_id as number | undefined,
            attendees: e.attendees as { id: number }[] | undefined,
          })),
        },
      ];

      // Build node lookup: type-id -> flowNodeId
      const nodeIdMap = new Map<string, string>();
      const flowNodes: Node[] = [];
      const flowEdges: Edge[] = [];
      let cursorY = 50;

      for (const section of sections) {
        if (section.items.length === 0) continue;

        const color = ENTITY_COLORS[section.type];
        const cols = Math.min(section.items.length, COLS_PER_ROW);
        const rows = Math.ceil(section.items.length / COLS_PER_ROW);
        const frameW = cols * (NODE_W + NODE_GAP_X) - NODE_GAP_X + FRAME_PAD * 2;
        const frameH = rows * (NODE_H + NODE_GAP_Y) - NODE_GAP_Y + FRAME_PAD * 2 + 28; // 28 for label

        // Frame node
        const frameId = `frame-${section.type}`;
        flowNodes.push({
          id: frameId,
          type: "frame",
          position: { x: 50, y: cursorY },
          style: { width: frameW, height: frameH },
          data: {
            label: `${ENTITY_LABELS[section.type]}s (${section.items.length})`,
            color,
            dbFrameId: 0,
          },
          selectable: false,
          draggable: false,
        });

        // Entity nodes inside the frame
        section.items.forEach((item, i) => {
          const col = i % COLS_PER_ROW;
          const row = Math.floor(i / COLS_PER_ROW);
          const x = 50 + FRAME_PAD + col * (NODE_W + NODE_GAP_X);
          const y = cursorY + FRAME_PAD + 28 + row * (NODE_H + NODE_GAP_Y);
          const flowId = `${section.type}-${item.id}`;

          nodeIdMap.set(flowId, flowId);
          flowNodes.push({
            id: flowId,
            type: "entity",
            position: { x, y },
            data: {
              entityType: section.type,
              entityId: item.id,
              label: item.name,
              subtitle: item.subtitle || "",
              dbNodeId: 0,
            } satisfies EntityNodeData,
          });
        });

        cursorY += frameH + FRAME_GAP;
      }

      // Build edges from relationships
      let edgeIdx = 0;
      const addedEdges = new Set<string>();

      function addEdge(sourceId: string, targetId: string, label?: string) {
        const key = [sourceId, targetId].sort().join("--");
        if (addedEdges.has(key)) return;
        if (!nodeIdMap.has(sourceId) || !nodeIdMap.has(targetId)) return;
        addedEdges.add(key);
        flowEdges.push({
          id: `edge-${edgeIdx++}`,
          source: sourceId,
          target: targetId,
          type: "smoothstep",
          animated: true,
          label,
          style: { stroke: "#6366f1", strokeWidth: 1.5 },
          labelStyle: { fontSize: 10, fill: "#94a3b8" },
        });
      }

      // Project → Client
      for (const section of sections) {
        if (section.type !== "project") continue;
        for (const item of section.items) {
          if (item.client_id) {
            addEdge(`project-${item.id}`, `client-${item.client_id}`);
          }
          // Project → Team Members
          if (item.team_members) {
            for (const tm of item.team_members) {
              addEdge(`project-${item.id}`, `team_member-${tm.id}`);
            }
          }
          // Project → Processes
          if (item.processes) {
            for (const pr of item.processes) {
              addEdge(`project-${item.id}`, `process-${pr.id}`);
            }
          }
        }
      }

      // Meeting → Project, Meeting → Attendees
      for (const section of sections) {
        if (section.type !== "meeting_note") continue;
        for (const item of section.items) {
          if (item.project_id) {
            addEdge(`meeting_note-${item.id}`, `project-${item.project_id}`);
          }
          if (item.attendees) {
            for (const a of item.attendees) {
              addEdge(`meeting_note-${item.id}`, `team_member-${a.id}`);
            }
          }
        }
      }

      // Process → Owner (team member)
      for (const section of sections) {
        if (section.type !== "process") continue;
        for (const item of section.items) {
          if (item.owner_id) {
            addEdge(`process-${item.id}`, `team_member-${item.owner_id}`);
          }
        }
      }

      setNodes(flowNodes);
      setEdges(flowEdges);
    } catch (e) {
      console.error("Failed to build overview", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    buildOverview();
  }, [buildOverview]);

  const onNodesChange: OnNodesChange = useCallback((changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange: OnEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === "frame") return;
    const d = node.data as EntityNodeData;
    setSelectedNode({
      entityType: d.entityType,
      entityId: d.entityId,
      label: d.label,
    });
  }, []);

  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">Building overview...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-12 items-center gap-2 border-b border-border bg-background px-3">
        <Link href="/canvas">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </Link>
        <span className="text-sm font-semibold">Knowledge Base Overview</span>
        <span className="text-xs text-muted-foreground">
          — All entities and relationships
        </span>
        <div className="ml-auto">
          <Button variant="outline" size="sm" onClick={buildOverview}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onInit={(instance) => {
              rfInstance.current = instance;
              setTimeout(() => instance.fitView({ padding: 0.1 }), 100);
            }}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
            nodesDraggable
            nodesConnectable={false}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#374151" />
            <MiniMap
              nodeStrokeWidth={3}
              pannable
              zoomable
              className="!bg-background/80 !border-border"
            />
            <Controls className="!bg-background !border-border !shadow-md" />
          </ReactFlow>
        </div>
        {selectedNode && (
          <DetailPanel
            entityType={selectedNode.entityType}
            entityId={selectedNode.entityId}
            nodeLabel={selectedNode.label}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </div>
  );
}
