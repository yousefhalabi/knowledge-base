"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderKanban,
  RefreshCw,
  Zap,
  Users,
  BookOpen,
  FileText,
  Building2,
  LayoutDashboard,
  Map,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Processes", href: "/processes", icon: RefreshCw },
  { label: "Activities", href: "/activities", icon: Zap },
  { label: "Team", href: "/team", icon: Users },
  { label: "Resources", href: "/resources", icon: BookOpen },
  { label: "Meetings", href: "/meetings", icon: FileText },
  { label: "Clients", href: "/clients", icon: Building2 },
  { label: "Canvas", href: "/canvas", icon: Map },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-col border-r border-border bg-sidebar">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
          KB
        </div>
        <span className="text-sm font-semibold text-sidebar-foreground">
          Knowledge Base
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-3">
        <p className="text-xs text-muted-foreground">Agency KB v1.0</p>
      </div>
    </aside>
  );
}
