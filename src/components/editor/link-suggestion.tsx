"use client";

import { ReactRenderer } from "@tiptap/react";
import type { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import tippy, { type Instance as TippyInstance } from "tippy.js";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  useCallback,
} from "react";
import { links } from "@/lib/api";

export interface LinkSuggestionItem {
  entity_type: string;
  entity_id: number;
  title: string;
  subtitle: string;
}

interface LinkSuggestionListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

const entityTypeLabels: Record<string, string> = {
  project: "Project",
  process: "Process",
  activity: "Activity",
  resource: "Resource",
  meeting_note: "Meeting",
  team_member: "Person",
  client: "Client",
};

const LinkSuggestionList = forwardRef<
  LinkSuggestionListRef,
  SuggestionProps<LinkSuggestionItem>
>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = useCallback(
    (index: number) => {
      const item = props.items[index];
      if (item) {
        props.command(item);
      }
    },
    [props]
  );

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === "ArrowUp") {
        setSelectedIndex(
          (prev) => (prev + props.items.length - 1) % props.items.length
        );
        return true;
      }
      if (event.key === "ArrowDown") {
        setSelectedIndex((prev) => (prev + 1) % props.items.length);
        return true;
      }
      if (event.key === "Enter") {
        selectItem(selectedIndex);
        return true;
      }
      return false;
    },
  }));

  useEffect(() => {
    setSelectedIndex(0);
  }, [props.items]);

  if (props.items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-popover p-2 shadow-md">
        <p className="text-sm text-muted-foreground">No results found</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-popover shadow-md overflow-hidden min-w-[240px]">
      {props.items.map((item, index) => (
        <button
          key={`${item.entity_type}-${item.entity_id}`}
          className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
            index === selectedIndex
              ? "bg-accent text-accent-foreground"
              : "hover:bg-accent/50"
          }`}
          onClick={() => selectItem(index)}
        >
          <span className="inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium bg-muted text-muted-foreground">
            {entityTypeLabels[item.entity_type] || item.entity_type}
          </span>
          <span className="truncate font-medium">{item.title}</span>
          {item.subtitle && (
            <span className="ml-auto truncate text-xs text-muted-foreground">
              {item.subtitle}
            </span>
          )}
        </button>
      ))}
    </div>
  );
});

LinkSuggestionList.displayName = "LinkSuggestionList";

export const linkSuggestionOptions: Omit<
  SuggestionOptions<LinkSuggestionItem>,
  "editor"
> = {
  char: "[[",
  allowSpaces: true,

  items: async ({ query }: { query: string }) => {
    if (!query || query.length < 1) return [];
    try {
      return await links.searchEntities(query, 8);
    } catch {
      return [];
    }
  },

  command: ({ editor, range, props: item }) => {
    editor
      .chain()
      .focus()
      .deleteRange(range)
      .insertContent({
        type: "internalLink",
        attrs: {
          entityType: item.entity_type,
          entityId: item.entity_id,
          label: item.title,
        },
      })
      .insertContent(" ")
      .run();
  },

  render: () => {
    let component: ReactRenderer<LinkSuggestionListRef> | null = null;
    let popup: TippyInstance[] | null = null;

    return {
      onStart: (props) => {
        component = new ReactRenderer(LinkSuggestionList, {
          props,
          editor: props.editor,
        });

        if (!props.clientRect) return;

        popup = tippy("body", {
          getReferenceClientRect: props.clientRect as () => DOMRect,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: "manual",
          placement: "bottom-start",
        });
      },

      onUpdate(props) {
        component?.updateProps(props);

        if (popup && props.clientRect) {
          popup[0].setProps({
            getReferenceClientRect: props.clientRect as () => DOMRect,
          });
        }
      },

      onKeyDown(props) {
        if (props.event.key === "Escape") {
          popup?.[0]?.hide();
          return true;
        }
        return component?.ref?.onKeyDown(props) ?? false;
      },

      onExit() {
        popup?.[0]?.destroy();
        component?.destroy();
      },
    };
  },
};
