"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import {
  FolderKanban,
  RefreshCw,
  Zap,
  Users,
  BookOpen,
  FileText,
  Building2,
  LayoutDashboard,
  Search,
} from "lucide-react";
import { search as searchApi } from "@/lib/api";

interface SearchResult {
  entity_type: string;
  entity_id: number;
  title: string;
  snippet: string;
  rank: number;
}

const entityConfig: Record<
  string,
  { label: string; pluralLabel: string; route: string; icon: React.ComponentType<{ className?: string }> }
> = {
  project: { label: "Project", pluralLabel: "Projects", route: "/projects", icon: FolderKanban },
  process: { label: "Process", pluralLabel: "Processes", route: "/processes", icon: RefreshCw },
  activity: { label: "Activity", pluralLabel: "Activities", route: "/activities", icon: Zap },
  team_member: { label: "Person", pluralLabel: "Team", route: "/team", icon: Users },
  resource: { label: "Resource", pluralLabel: "Resources", route: "/resources", icon: BookOpen },
  meeting_note: { label: "Meeting", pluralLabel: "Meetings", route: "/meetings", icon: FileText },
  client: { label: "Client", pluralLabel: "Clients", route: "/clients", icon: Building2 },
};

const quickNavItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Processes", href: "/processes", icon: RefreshCw },
  { label: "Activities", href: "/activities", icon: Zap },
  { label: "Team", href: "/team", icon: Users },
  { label: "Resources", href: "/resources", icon: BookOpen },
  { label: "Meetings", href: "/meetings", icon: FileText },
  { label: "Clients", href: "/clients", icon: Building2 },
];

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cmd+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = (await searchApi.query(query, 20)) as SearchResult[];
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const navigateTo = useCallback(
    (path: string) => {
      setOpen(false);
      setQuery("");
      setResults([]);
      router.push(path);
    },
    [router]
  );

  // Group results by entity type
  const groupedResults = results.reduce<Record<string, SearchResult[]>>(
    (groups, result) => {
      const key = result.entity_type;
      if (!groups[key]) groups[key] = [];
      groups[key].push(result);
      return groups;
    },
    {}
  );

  const hasResults = Object.keys(groupedResults).length > 0;
  const showQuickNav = !query.trim();

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Search everything or navigate quickly">
      <CommandInput
        placeholder="Search everything..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {loading && query.trim() && (
          <div className="py-4 text-center text-sm text-muted-foreground">
            Searching...
          </div>
        )}

        {!loading && query.trim() && !hasResults && (
          <CommandEmpty>No results found for &quot;{query}&quot;</CommandEmpty>
        )}

        {/* Search results grouped by type */}
        {hasResults &&
          Object.entries(groupedResults).map(([entityType, items]) => {
            const config = entityConfig[entityType];
            if (!config) return null;
            const Icon = config.icon;

            return (
              <CommandGroup key={entityType} heading={config.pluralLabel}>
                {items.map((item) => (
                  <CommandItem
                    key={`${item.entity_type}-${item.entity_id}`}
                    value={`${item.title} ${stripHtml(item.snippet)}`}
                    onSelect={() =>
                      navigateTo(`${config.route}/${item.entity_id}`)
                    }
                  >
                    <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-medium truncate">{item.title}</span>
                      {item.snippet && (
                        <span
                          className="text-xs text-muted-foreground truncate [&>mark]:bg-yellow-200 [&>mark]:text-foreground [&>mark]:rounded-sm [&>mark]:px-0.5 dark:[&>mark]:bg-yellow-900"
                          dangerouslySetInnerHTML={{
                            __html: item.snippet,
                          }}
                        />
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}

        {/* Quick navigation when no query */}
        {showQuickNav && (
          <>
            <CommandGroup heading="Quick Navigation">
              {quickNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.href}
                    value={item.label}
                    onSelect={() => navigateTo(item.href)}
                  >
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Actions">
              <CommandItem
                value="Search all entries"
                onSelect={() => {
                  // Focus the search input - it's already focused by default
                }}
              >
                <Search className="h-4 w-4 text-muted-foreground" />
                <span>Start typing to search...</span>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>

      {/* Footer with keyboard shortcuts */}
      <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
              &uarr;&darr;
            </kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
              &crarr;
            </kbd>
            Select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">
              esc
            </kbd>
            Close
          </span>
        </div>
      </div>
    </CommandDialog>
  );
}
