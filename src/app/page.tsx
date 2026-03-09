import Link from "next/link";
import {
  FolderKanban,
  RefreshCw,
  Zap,
  Users,
  BookOpen,
  FileText,
  Building2,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const sections = [
  {
    name: "Projects",
    href: "/projects",
    description: "Client projects and case studies",
    icon: FolderKanban,
    count: 0,
  },
  {
    name: "Processes",
    href: "/processes",
    description: "Workflows and procedures",
    icon: RefreshCw,
    count: 0,
  },
  {
    name: "Activities",
    href: "/activities",
    description: "Services and methodologies",
    icon: Zap,
    count: 0,
  },
  {
    name: "Team",
    href: "/team",
    description: "People and roles",
    icon: Users,
    count: 0,
  },
  {
    name: "Resources",
    href: "/resources",
    description: "Templates, guides, and assets",
    icon: BookOpen,
    count: 0,
  },
  {
    name: "Meetings",
    href: "/meetings",
    description: "Notes and decisions",
    icon: FileText,
    count: 0,
  },
  {
    name: "Clients",
    href: "/clients",
    description: "Client directory",
    icon: Building2,
    count: 0,
  },
];

export default function Home() {
  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your agency&apos;s single source of truth
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link key={section.name} href={section.href} className="group">
              <Card className="transition-shadow group-hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-5 w-5 text-foreground/70" />
                    </div>
                    <span className="text-2xl font-bold text-muted-foreground">
                      {section.count}
                    </span>
                  </div>
                  <CardTitle className="mt-2">{section.name}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
