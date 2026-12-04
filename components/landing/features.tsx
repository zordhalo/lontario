"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FileText, Gauge, MessageSquare, Columns3 } from "lucide-react";
import { cn } from "@/lib/utils";

function Row({ title, detail, tag }: { title: string; detail: string; tag?: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50 border border-border">
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      {tag && <Badge variant="outline" className="text-xs">{tag}</Badge>}
    </div>
  );
}

const features = [
  {
    number: "01",
    label: "Intake",
    title: "Résumé parsing",
    description:
      "Paste résumé text and GPT-4o returns structured fields: contact details, skills, work history, education and years of experience. The parser takes text; PDF and DOCX text extraction is not built.",
    stat: "6",
    statLabel: "kinds of fields extracted",
    statTooltip: "Contact, skills, experience, education, certifications, years of experience.",
    icon: FileText,
    visual: (
      <div className="mt-6 space-y-3">
        <Row title="Skills" detail="Technical, tools, soft skills" />
        <Row title="Experience" detail="Titles, companies, dates, highlights" />
        <Row title="Education" detail="Degrees and certifications" />
      </div>
    ),
  },
  {
    number: "02",
    label: "Scoring",
    title: "Candidate scoring",
    description:
      "Each candidate is scored 0-100 against the job, with a breakdown, strengths, concerns and a recommendation. The weights live in the scoring prompt. The model applies them, so treat scores as a triage aid, not a verdict.",
    stat: "40/30/15/15",
    statLabel: "skills / experience / education / keywords",
    statTooltip: "Weights stated in the scoring system prompt in lib/ai/openai.ts.",
    icon: Gauge,
    visual: (
      <div className="mt-6 space-y-4">
        {[
          ["Skills match", "w-2/5"],
          ["Experience relevance", "w-[30%]"],
          ["Education fit", "w-[15%]"],
          ["Keyword alignment", "w-[15%]"],
        ].map(([name, width]) => (
          <div key={name}>
            <p className="mb-1 text-sm text-muted-foreground">{name}</p>
            <div className="h-3 rounded-full bg-secondary overflow-hidden">
              <div className={cn("h-full rounded-full bg-accent", width)} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    number: "03",
    label: "Interviews",
    title: "Generated interviews with rubrics",
    description:
      "For a candidate and a job, the app generates 8-10 questions across technical, behavioral and system-design categories, each with a three-tier scoring rubric. Candidates answer through a token link, and answers are evaluated against the rubric.",
    stat: "8-10",
    statLabel: "questions per interview",
    statTooltip: "Set in the question-generation prompt; structured output is validated with Zod.",
    icon: MessageSquare,
    visual: (
      <div className="mt-6 space-y-3">
        <Row title="Question" detail="Tied to the job and the candidate's background" tag="technical" />
        <Row title="Rubric" detail="Excellent / good / needs work, per criterion" />
        <Row title="Evaluation" detail="Score 0-10 with feedback per answer" />
      </div>
    ),
  },
  {
    number: "04",
    label: "Pipeline",
    title: "Kanban pipeline",
    description:
      "Candidates move through nine stages on a drag-and-drop board, and every move is written to an activity log. Recruiters can also review completed interviews and see what needs attention on the dashboard.",
    stat: "9",
    statLabel: "pipeline stages",
    statTooltip: "applied, screening, ai_interview, phone_screen, technical, onsite, offer, hired, rejected.",
    icon: Columns3,
    visual: (
      <div className="mt-6 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
        {["Applied", "Screening", "AI interview", "Phone screen", "Technical", "Onsite", "Offer", "Hired", "Rejected"].map((stage) => (
          <div key={stage} className="rounded-lg border border-border bg-secondary/50 px-2 py-3 text-center">
            {stage}
          </div>
        ))}
      </div>
    ),
  },
];

export function Features() {
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting) {
            setVisibleCards((prev) => new Set(prev).add(index));
          }
        });
      },
      { threshold: 0.2, rootMargin: "-50px" }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              What it does
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Four stages of a recruiting workflow, each backed by code you can read.
            </p>
          </div>

          <div className="grid gap-8 md:gap-12">
            {features.map((feature, index) => (
              <div
                key={feature.number}
                ref={(el) => { cardRefs.current[index] = el; }}
                data-index={index}
                className={cn(
                  "grid md:grid-cols-2 gap-8 items-start p-6 lg:p-8 rounded-3xl bg-card border border-border",
                  "transition-all duration-500 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5",
                  visibleCards.has(index)
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                )}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-mono text-accent font-semibold px-2 py-1 rounded bg-accent/10">[{feature.number}]</span>
                    <span className="text-sm text-muted-foreground uppercase tracking-wide font-medium">{feature.label}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-end gap-2 cursor-help group">
                        <span className="text-5xl font-bold text-accent group-hover:text-glow transition-all">{feature.stat}</span>
                        <span className="text-sm text-muted-foreground pb-2">
                          {feature.statLabel}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="bg-card border border-border text-muted-foreground">
                      <p>{feature.statTooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="bg-background rounded-2xl p-4 border border-border">
                  {feature.visual}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
}
