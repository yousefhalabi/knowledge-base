// Combines the InternalLink node with the Suggestion plugin
// to provide [[ autocomplete for internal linking

import { Node, mergeAttributes } from "@tiptap/react";
import Suggestion from "@tiptap/suggestion";
import { linkSuggestionOptions } from "./link-suggestion";
import type { LinkSuggestionItem } from "./link-suggestion";

export const InternalLinkSuggestion = Node.create({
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
    return [{ tag: 'span[data-internal-link]' }];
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

  addProseMirrorPlugins() {
    return [
      Suggestion<LinkSuggestionItem>({
        editor: this.editor,
        ...linkSuggestionOptions,
      }),
    ];
  },
});
