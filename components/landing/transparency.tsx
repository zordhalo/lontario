"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Eye, GitBranch, FileCode, Scale, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const comparisonData = [
  {
    feature: "Candidate scoring",
    detail: "One structured GPT-4o call per candidate. No embeddings or vector search.",
  },
  {
    feature: "Weights",
    detail: "Stated in the scoring system prompt (40/30/15/15) and applied by the model.",
  },
  {
    feature: "Output",
    detail: "JSON validated against Zod schemas before anything is stored.",
  },
  {
    feature: "Learning",
    detail: "None. Static prompts, no fine-tuning on candidate data.",
  },
  {
    feature: "Source code",
    detail: "MIT licensed.",
  },
];

const transparencyCards = [
  {
    icon: Eye,
    title: "See Everything",
    description: "Every prompt, every scoring rubric, every decision point is visible in the codebase. No \"proprietary algorithms\" — just solid engineering you can inspect.",
  },
  {
    icon: GitBranch,
    title: "Fork & Modify",
    description: "Don't like how we score candidates? Fork the repo and change it. MIT licensed means you own your modifications.",
  },
  {
    icon: FileCode,
    title: "Learn How It Works",
    description: "AI responses are validated against Zod schemas, daily spend is capped by a budget guard, and the scoring and budget logic have unit tests.",
  },
  {
    icon: Scale,
    title: "Honest Limitations",
    description: "The README lists what is not built: no PDF text extraction, no invite emails, and parts of the dashboard still read mock data.",
  },
];

export function Transparency() {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  return (
      <section id="transparency" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-accent/10 text-accent border-accent/20 hover:bg-accent/20">
              How it is built
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              Readable by design
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              The prompts, scoring weights and schemas are plain code in the repo, so you can
              see exactly what the AI is asked to do.
            </p>
          </div>

          {/* Main grid with connecting background */}
          <div className="relative">
            {/* Subtle connecting line between left and right sections */}
            <div className="hidden lg:block absolute left-1/2 top-12 bottom-12 w-px bg-gradient-to-b from-transparent via-border to-transparent" />

            <div className="grid lg:grid-cols-2 gap-12 items-start">
              {/* Left side - Feature cards */}
              <div className="space-y-4">
                {transparencyCards.map((card, index) => (
                  <div 
                    key={card.title}
                    className={cn(
                      "p-6 rounded-2xl bg-card border border-border transition-all duration-300",
                      "hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5",
                      "group cursor-default"
                    )}
                    style={{ transitionDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                        <card.icon className="h-5 w-5 text-accent" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground">{card.title}</h3>
                    </div>
                    <p className="text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Right side - Comparison table and mission */}
              <div className="sticky top-24 space-y-6">
                <div className="p-6 rounded-2xl bg-card border border-border">
                  <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                    How scoring works
                    <Sparkles className="h-4 w-4 text-accent" />
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Topic</th>
                          <th className="text-left text-sm font-medium text-accent pb-3">In Lontario</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {comparisonData.map((row, index) => (
                          <tr
                            key={row.feature}
                            className={cn(
                              "border-b border-border last:border-0 transition-colors",
                              hoveredRow === index && "bg-muted/50"
                            )}
                            onMouseEnter={() => setHoveredRow(index)}
                            onMouseLeave={() => setHoveredRow(null)}
                          >
                            <td className="py-4 pr-4 text-foreground font-medium">{row.feature}</td>
                            <td className="py-4 text-muted-foreground">{row.detail}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* About card */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 hover:border-accent/40 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-6 w-6 rounded-lg bg-accent/20 flex items-center justify-center">
                      <span className="text-accent text-xs font-bold">i</span>
                    </div>
                    <h4 className="font-semibold text-foreground">About this project</h4>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Lontario is a portfolio build of an AI recruiting pipeline: résumé parsing,
                    candidate scoring, interview generation and a Kanban board. It is not a hosted product,
                    and the scores it produces are advisory.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
