"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import { useCallback, useEffect, useRef } from "react";
import { Toolbar } from "./toolbar";
import { InternalLinkSuggestion } from "./internal-link-suggestion";
import type { InternalLinkAttrs } from "./internal-link-extension";

interface RichTextEditorProps {
  content: string;
  onChange?: (html: string) => void;
  onLinksChange?: (links: { target_type: string; target_id: number }[]) => void;
  placeholder?: string;
  editable?: boolean;
  className?: string;
}

// Extract internal link references from the editor's JSON content
function extractInternalLinks(editor: ReturnType<typeof useEditor>): { target_type: string; target_id: number }[] {
  if (!editor) return [];
  const links: { target_type: string; target_id: number }[] = [];
  const seen = new Set<string>();

  editor.state.doc.descendants((node) => {
    if (node.type.name === "internalLink") {
      const attrs = node.attrs as InternalLinkAttrs;
      if (attrs.entityType && attrs.entityId) {
        const key = `${attrs.entityType}:${attrs.entityId}`;
        if (!seen.has(key)) {
          seen.add(key);
          links.push({ target_type: attrs.entityType, target_id: attrs.entityId });
        }
      }
    }
  });

  return links;
}

export function RichTextEditor({
  content,
  onChange,
  onLinksChange,
  placeholder = "Start writing... (type [[ to link to other entries)",
  editable = true,
  className,
}: RichTextEditorProps) {
  const onChangeRef = useRef(onChange);
  const onLinksChangeRef = useRef(onLinksChange);
  onChangeRef.current = onChange;
  onLinksChangeRef.current = onLinksChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-md max-w-full",
        },
      }),
      Placeholder.configure({ placeholder }),
      Typography,
      InternalLinkSuggestion,
    ],
    content,
    editable,
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[120px] px-4 py-3",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChangeRef.current?.(html);
      onLinksChangeRef.current?.(extractInternalLinks(editor));
    },
  });

  // Handle click on internal links when not editable (read mode navigation)
  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      if (editable) return;
      const target = event.target as HTMLElement;
      const linkEl = target.closest("[data-internal-link]") as HTMLElement | null;
      if (linkEl) {
        const entityType = linkEl.getAttribute("data-entity-type");
        const entityId = linkEl.getAttribute("data-entity-id");
        if (entityType && entityId) {
          // Navigate to the linked entity
          const routeMap: Record<string, string> = {
            project: "/projects",
            process: "/processes",
            activity: "/activities",
            resource: "/resources",
            meeting_note: "/meetings",
            team_member: "/team",
            client: "/clients",
          };
          const route = routeMap[entityType];
          if (route) {
            window.location.href = `${route}/${entityId}`;
          }
        }
      }
    },
    [editable]
  );

  // Sync editable prop
  useEffect(() => {
    if (editor && editor.isEditable !== editable) {
      editor.setEditable(editable);
    }
  }, [editor, editable]);

  return (
    <div
      className={`rounded-md border border-input bg-background ${className ?? ""}`}
    >
      {editable && <Toolbar editor={editor} />}
      <div onClick={handleClick}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
