"use client";

// Every number here is a count taken from the code (types/index.ts, app/api/ai).
const stats = [
  { value: "9", label: "Pipeline stages", subtext: "From applied to hired, on a drag-and-drop Kanban board" },
  { value: "6", label: "AI endpoints", subtext: "Parse, score, generate questions, evaluate, follow up, scrape" },
  { value: "10", label: "Interview states", subtext: "Scheduled, in progress, completed, expired, and more" },
  { value: "MIT", label: "Licensed", subtext: "Read it, fork it, run it yourself" },
];

export function Stats() {
  return (
    <section className="py-16 bg-card/30 border-y border-border">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl sm:text-4xl font-bold text-accent">{stat.value}</p>
              <p className="mt-2 text-sm font-medium text-foreground">{stat.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.subtext}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
