"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ReactFlow,
  Background,
  MiniMap,
  Controls,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  BackgroundVariant,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { canvases as api } from "@/lib/api";
import type {
  CanvasWithContents,
  CanvasNode as DBNode,
  CanvasEdge as DBEdge,
  CanvasFrame as DBFrame,
  CanvasNodeEntityType,
} from "@/lib/types";
import {
  EntityNode,
  FrameNode,
  StickyNoteNode,
  CanvasToolbar,
  EntitySidebar,
  DetailPanel,
} from "@/components/canvas";
import type { EntityNodeData } from "@/components/canvas/entity-node";

const nodeTypes = {
  entity: EntityNode,
  frame: FrameNode,
  stickyNote: StickyNoteNode,
};

function dbNodesToFlow(dbNodes: DBNode[]): Node[] {
  return dbNodes.map((n) => {
    const extra = n.node_data ? JSON.parse(n.node_data) : {};
    if (n.entity_type === "note") {
      return {
        id: `node-${n.id}`,
        type: "stickyNote",
        position: { x: n.position_x, y: n.position_y },
        data: {
          label: extra.label || "Note",
          content: extra.content || "",
          dbNodeId: n.id,
        },
      };
    }
    return {
      id: `node-${n.id}`,
      type: "entity",
      position: { x: n.position_x, y: n.position_y },
      data: {
        entityType: n.entity_type as CanvasNodeEntityType,
        entityId: n.entity_id,
        label: extra.label || "Untitled",
        subtitle: extra.subtitle || "",
        dbNodeId: n.id,
      } satisfies EntityNodeData,
    };
  });
}

function dbFramesToFlow(dbFrames: DBFrame[]): Node[] {
  return dbFrames.map((f) => ({
    id: `frame-${f.id}`,
    type: "frame",
    position: { x: f.position_x, y: f.position_y },
    style: { width: f.width || 400, height: f.height || 300 },
    data: {
      label: f.label || "Frame",
      color: f.color || "#475569",
      dbFrameId: f.id,
    },
  }));
}

function dbEdgesToFlow(dbEdges: DBEdge[]): Edge[] {
  return dbEdges.map((e) => ({
    id: `edge-${e.id}`,
    source: `node-${e.source_node_id}`,
    target: `node-${e.target_node_id}`,
    label: e.label || undefined,
    type: "smoothstep",
    animated: e.edge_type === "relationship",
    style: { stroke: e.edge_type === "relationship" ? "#6366f1" : "#94a3b8" },
    data: { dbEdgeId: e.id },
  }));
}

export default function CanvasWorkspacePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const canvasId = Number(searchParams.get("id"));

  const [canvas, setCanvas] = useState<CanvasWithContents | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<{
    entityType: CanvasNodeEntityType;
    entityId: number | null;
    label: string;
  } | null>(null);

  const rfInstance = useRef<ReactFlowInstance | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load canvas
  useEffect(() => {
    if (!canvasId) {
      router.push("/canvas");
      return;
    }
    async function load() {
      try {
        const data = (await api.getWithContents(canvasId)) as CanvasWithContents;
        setCanvas(data);
        const flowNodes = [
          ...dbFramesToFlow(data.frames || []),
          ...dbNodesToFlow(data.nodes || []),
        ];
        setNodes(flowNodes);
        setEdges(dbEdgesToFlow(data.edges || []));
      } catch {
        router.push("/canvas");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [canvasId, router]);

  // Save node position on drag end (debounced)
  const saveNodePosition = useCallback(
    (nodeId: string, x: number, y: number) => {
      const dbId = parseInt(nodeId.replace("node-", "").replace("frame-", ""));
      const isFrame = nodeId.startsWith("frame-");
      if (isFrame) {
        api.frames.update(dbId, { position_x: x, position_y: y });
      } else {
        api.nodes.update(dbId, { position_x: x, position_y: y });
      }
    },
    []
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      setNodes((nds) => applyNodeChanges(changes, nds));

      // Save position changes
      for (const change of changes) {
        if (change.type === "position" && change.position && !change.dragging) {
          saveNodePosition(change.id, change.position.x, change.position.y);
        }
      }
    },
    [saveNodePosition]
  );

  const onEdgesChange: OnEdgesChange = useCallback((changes) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));

    for (const change of changes) {
      if (change.type === "remove") {
        const dbId = parseInt(change.id.replace("edge-", ""));
        if (!isNaN(dbId)) api.edges.delete(dbId);
      }
    }
  }, []);

  const onConnect: OnConnect = useCallback(
    async (connection: Connection) => {
      if (!canvasId) return;
      const sourceDbId = parseInt(connection.source.replace("node-", ""));
      const targetDbId = parseInt(connection.target.replace("node-", ""));
      if (isNaN(sourceDbId) || isNaN(targetDbId)) return;

      try {
        const dbEdge = (await api.edges.create({
          canvas_id: canvasId,
          source_node_id: sourceDbId,
          target_node_id: targetDbId,
          edge_type: "manual",
        })) as DBEdge;

        const flowEdge: Edge = {
          id: `edge-${dbEdge.id}`,
          source: connection.source,
          target: connection.target,
          type: "smoothstep",
          style: { stroke: "#94a3b8" },
          data: { dbEdgeId: dbEdge.id },
        };
        setEdges((eds) => addEdge(flowEdge, eds));
      } catch {
        // fallback
        setEdges((eds) => addEdge({ ...connection, type: "smoothstep" }, eds));
      }
    },
    [canvasId]
  );

  // Node click → detail panel
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === "frame") return;
    const d = node.data as EntityNodeData;
    setSelectedNode({
      entityType: d.entityType || "note",
      entityId: d.entityId || null,
      label: d.label || "Note",
    });
  }, []);

  const onPaneClick = useCallback(() => setSelectedNode(null), []);

  // Add entity node from sidebar
  const handleAddNode = useCallback(
    async (
      entityType: CanvasNodeEntityType,
      entityId: number | null,
      label: string,
      subtitle?: string
    ) => {
      if (!canvasId) return;
      const viewport = rfInstance.current?.getViewport();
      const x = -(viewport?.x || 0) / (viewport?.zoom || 1) + 100 + Math.random() * 200;
      const y = -(viewport?.y || 0) / (viewport?.zoom || 1) + 100 + Math.random() * 200;

      try {
        const dbNode = (await api.nodes.create({
          canvas_id: canvasId,
          entity_type: entityType,
          entity_id: entityId,
          position_x: x,
          position_y: y,
          node_data: JSON.stringify({ label, subtitle }),
        })) as DBNode;

        const flowNode: Node = {
          id: `node-${dbNode.id}`,
          type: "entity",
          position: { x, y },
          data: {
            entityType,
            entityId,
            label,
            subtitle: subtitle || "",
            dbNodeId: dbNode.id,
          } satisfies EntityNodeData,
        };
        setNodes((nds) => [...nds, flowNode]);
      } catch (e) {
        console.error("Failed to add node", e);
      }
    },
    [canvasId]
  );

  // Add sticky note
  const handleAddStickyNote = useCallback(async () => {
    if (!canvasId) return;
    const viewport = rfInstance.current?.getViewport();
    const x = -(viewport?.x || 0) / (viewport?.zoom || 1) + 200;
    const y = -(viewport?.y || 0) / (viewport?.zoom || 1) + 200;

    try {
      const dbNode = (await api.nodes.create({
        canvas_id: canvasId,
        entity_type: "note",
        position_x: x,
        position_y: y,
        node_data: JSON.stringify({ label: "New Note" }),
      })) as DBNode;

      setNodes((nds) => [
        ...nds,
        {
          id: `node-${dbNode.id}`,
          type: "stickyNote",
          position: { x, y },
          data: { label: "New Note", content: "", dbNodeId: dbNode.id },
        },
      ]);
    } catch (e) {
      console.error("Failed to add sticky note", e);
    }
  }, [canvasId]);

  // Add frame
  const handleAddFrame = useCallback(async () => {
    if (!canvasId) return;
    const viewport = rfInstance.current?.getViewport();
    const x = -(viewport?.x || 0) / (viewport?.zoom || 1) + 50;
    const y = -(viewport?.y || 0) / (viewport?.zoom || 1) + 50;

    try {
      const dbFrame = (await api.frames.create({
        canvas_id: canvasId,
        label: "New Frame",
        position_x: x,
        position_y: y,
        width: 400,
        height: 300,
        color: "#475569",
      })) as DBFrame;

      setNodes((nds) => [
        {
          id: `frame-${dbFrame.id}`,
          type: "frame",
          position: { x, y },
          style: { width: 400, height: 300 },
          data: { label: "New Frame", color: "#475569", dbFrameId: dbFrame.id },
        },
        ...nds,
      ]);
    } catch (e) {
      console.error("Failed to add frame", e);
    }
  }, [canvasId]);

  // Auto layout
  const handleAutoLayout = useCallback(() => {
    const entityNodes = nodes.filter((n) => n.type !== "frame");
    const cols = Math.ceil(Math.sqrt(entityNodes.length));
    const spacingX = 250;
    const spacingY = 160;

    setNodes((nds) =>
      nds.map((n) => {
        if (n.type === "frame") return n;
        const idx = entityNodes.findIndex((en) => en.id === n.id);
        if (idx < 0) return n;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const pos = { x: col * spacingX + 50, y: row * spacingY + 50 };
        saveNodePosition(n.id, pos.x, pos.y);
        return { ...n, position: pos };
      })
    );
  }, [nodes, saveNodePosition]);

  // Auto connect
  const handleAutoConnect = useCallback(async () => {
    if (!canvasId) return;
    try {
      await api.autoPopulate(canvasId);
      // Reload edges
      const data = (await api.getWithContents(canvasId)) as CanvasWithContents;
      setEdges(dbEdgesToFlow(data.edges || []));
    } catch (e) {
      console.error("Failed to auto-connect", e);
    }
  }, [canvasId]);

  // Canvas name change
  const handleNameChange = useCallback(
    async (name: string) => {
      if (!canvasId) return;
      await api.update(canvasId, { name });
      setCanvas((c) => (c ? { ...c, name } : c));
    },
    [canvasId]
  );

  // Drag and drop from sidebar
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData("application/canvas-entity");
      if (!raw || !rfInstance.current || !canvasId) return;

      const { entityType, entityId, label, subtitle } = JSON.parse(raw);
      const position = rfInstance.current.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });

      try {
        const dbNode = (await api.nodes.create({
          canvas_id: canvasId,
          entity_type: entityType,
          entity_id: entityId,
          position_x: position.x,
          position_y: position.y,
          node_data: JSON.stringify({ label, subtitle }),
        })) as DBNode;

        setNodes((nds) => [
          ...nds,
          {
            id: `node-${dbNode.id}`,
            type: "entity",
            position,
            data: {
              entityType,
              entityId,
              label,
              subtitle: subtitle || "",
              dbNodeId: dbNode.id,
            } satisfies EntityNodeData,
          },
        ]);
      } catch (e) {
        console.error("Failed to drop node", e);
      }
    },
    [canvasId]
  );

  // Delete key handler
  const onKeyDown = useCallback(
    async (e: React.KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        const selected = nodes.filter((n) => n.selected);
        for (const n of selected) {
          if (n.type === "frame") {
            const dbId = parseInt(n.id.replace("frame-", ""));
            if (!isNaN(dbId)) await api.frames.delete(dbId);
          } else {
            const dbId = parseInt(n.id.replace("node-", ""));
            if (!isNaN(dbId)) await api.nodes.delete(dbId);
          }
        }
        setNodes((nds) => nds.filter((n) => !n.selected));
      }
    },
    [nodes]
  );

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading canvas...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col" onKeyDown={onKeyDown} tabIndex={0}>
      <CanvasToolbar
        canvasName={canvas?.name || "Untitled"}
        onNameChange={handleNameChange}
        onAutoLayout={handleAutoLayout}
        onAutoConnect={handleAutoConnect}
        onAddFrame={handleAddFrame}
      />
      <div className="flex flex-1 overflow-hidden">
        <EntitySidebar onAddNode={handleAddNode} onAddStickyNote={handleAddStickyNote} />
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onInit={(instance) => {
              rfInstance.current = instance;
            }}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
            deleteKeyCode={null}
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
