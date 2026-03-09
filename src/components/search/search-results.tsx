"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  FolderKanban,
  RefreshCw,
  Zap,
  Users,
  BookOpen,
  FileText,
  Building2,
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

const allEntityTypes = Object.keys(entityConfig);

interface SearchResultsProps {
  initialQuery?: string;
}

export function SearchResults({ initialQuery = "" }: SearchResultsProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = (await searchApi.query(q, 50)) as SearchResult[];
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(query), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, performSearch]);

  const toggleFilter = (entityType: string) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(entityType)) {
        next.delete(entityType);
      } else {
        next.add(entityType);
      }
      return next;
    });
  };

  // Apply filters
  const filteredResults =
    activeFilters.size === 0
      ? results
      : results.filter((r) => activeFilters.has(r.entity_type));

  // Group by entity type
  const groupedResults = filteredResults.reduce<Record<string, SearchResult[]>>(
    (groups, result) => {
      const key = result.entity_type;
      if (!groups[key]) groups[key] = [];
      groups[key].push(result);
      return groups;
    },
    {}
  );

  // Count per type (unfiltered) for filter badges
  const countByType = results.reduce<Record<string, number>>((acc, r) => {
    acc[r.entity_type] = (acc[r.entity_type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search everything..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 pl-11 text-base"
          autoFocus
        />
      </div>

      {/* Section filters */}
      {results.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground mr-1">Filter:</span>
          {allEntityTypes.map((type) => {
            const config = entityConfig[type];
            const count = countByType[type] || 0;
            if (count === 0) return null;
            const isActive = activeFilters.has(type);

            return (
              <button
                key={type}
                onClick={() => toggleFilter(type)}
                className="cursor-pointer"
              >
                <Badge
                  variant={isActive ? "default" : "outline"}
                  className="gap-1"
                >
                  {config.pluralLabel}
                  <span className="text-xs opacity-70">({count})</span>
                </Badge>
              </button>
            );
          })}
          {activeFilters.size > 0 && (
            <button
              onClick={() => setActiveFilters(new Set())}
              className="text-xs text-muted-foreground hover:text-foreground underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="text-center text-sm text-muted-foreground py-8">
          Searching...
        </div>
      )}

      {/* No results */}
      {!loading && query.trim() && filteredResults.length === 0 && (
        <div className="text-center py-12">
          <Search className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">
            No results found for &quot;{query}&quot;
          </p>
          {activeFilters.size > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Try clearing your filters
            </p>
          )}
        </div>
      )}

      {/* Results grouped by section */}
      {!loading &&
        Object.entries(groupedResults).map(([entityType, items]) => {
          const config = entityConfig[entityType];
          if (!config) return null;
          const Icon = config.icon;

          return (
            <div key={entityType}>
              <div className="flex items-center gap-2 mb-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-muted-foreground">
                  {config.pluralLabel}
                </h2>
                <span className="text-xs text-muted-foreground">
                  ({items.length})
                </span>
              </div>
              <div className="space-y-1">
                {items.map((item) => (
                  <Link
                    key={`${item.entity_type}-${item.entity_id}`}
                    href={`${config.route}/${item.entity_id}`}
                    className="flex flex-col gap-0.5 rounded-lg border border-transparent px-3 py-2.5 hover:bg-accent/50 hover:border-border transition-colors"
                  >
                    <span className="font-medium text-sm">{item.title}</span>
                    {item.snippet && (
                      <span
                        className="text-xs text-muted-foreground line-clamp-2 [&>mark]:bg-yellow-200 [&>mark]:text-foreground [&>mark]:rounded-sm [&>mark]:px-0.5 dark:[&>mark]:bg-yellow-900"
                        dangerouslySetInnerHTML={{ __html: item.snippet }}
                      />
                    )}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}

      {/* Empty state when no query */}
      {!query.trim() && (
        <div className="text-center py-12">
          <Search className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">
            Start typing to search across all content
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Searches projects, processes, activities, team members, resources,
            meetings, and clients
          </p>
        </div>
      )}
    </div>
  );
}
