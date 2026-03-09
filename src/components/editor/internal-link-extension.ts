// Custom Tiptap Node extension for internal links between knowledge base entries
// Renders as an inline link node: [[Entity Name]]
// Stores entity_type and entity_id as attributes for resolving

import { Node, mergeAttributes } from "@tiptap/react";

export interface InternalLinkAttrs {
  entityType: string;
  entityId: number;
  label: string;
}

export const InternalLink = Node.create({
  name: "internalLink",
  group: "inline",
  inline: true,
  atom: true,

  addAttributes() {
    return {
      entityType: { default: null },
      entityId: { default: null },
      label: { default: null },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-internal-link]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-internal-link": "",
        "data-entity-type": HTMLAttributes.entityType,
        "data-entity-id": HTMLAttributes.entityId,
        class: "internal-link",
      }),
      HTMLAttributes.label || "Unknown",
    ];
  },
});
