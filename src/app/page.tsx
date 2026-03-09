const sections = [
  { name: "Projects", description: "Client projects and case studies", icon: "📁" },
  { name: "Processes", description: "Workflows and procedures", icon: "🔄" },
  { name: "Activities", description: "Services and methodologies", icon: "⚡" },
  { name: "Team", description: "People and roles", icon: "👥" },
  { name: "Resources", description: "Templates, guides, and assets", icon: "📚" },
  { name: "Meetings", description: "Notes and decisions", icon: "📝" },
  { name: "Clients", description: "Client directory", icon: "🏢" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white px-8 py-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Knowledge Base
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Your agency&apos;s single source of truth
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-8 py-10">
        <h2 className="mb-6 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
          Sections
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <div
              key={section.name}
              className="rounded-lg border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-2 text-2xl">{section.icon}</div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                {section.name}
              </h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {section.description}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
