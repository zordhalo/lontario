"use client";

import { Badge } from "@/components/ui/badge";
import { Briefcase, UserRoundSearch, Gauge, MessageSquare, Bot } from "lucide-react";

const steps = [
  {
    title: "1. Post a job",
    description: "A recruiter creates a job with required and nice-to-have skills. Active jobs appear on the public job board.",
    icon: Briefcase,
  },
  {
    title: "2. Candidates apply",
    description: "The public apply form takes contact details, a GitHub profile (required), optional LinkedIn and résumé upload, and a cover letter.",
    icon: UserRoundSearch,
  },
  {
    title: "3. Scoring",
    description: "In the background, the app pulls the GitHub profile, scores the candidate against the job, and pre-generates interview questions.",
    icon: Gauge,
  },
  {
    title: "4. Interview and review",
    description: "The recruiter schedules an interview. The candidate answers through a private link, and the recruiter reviews the evaluated answers.",
    icon: MessageSquare,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-card/50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            How Lontario works
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            One recruiter, one pipeline, from job post to interview review.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div
              key={step.title}
              className="group p-6 rounded-2xl bg-background border border-border hover:border-accent/50 transition-all duration-300"
            >
              <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                <step.icon className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 rounded-3xl bg-background border border-border">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-4">
                The AI interviewer
              </h3>
              <p className="text-muted-foreground mb-4">
                Questions are generated from the job and the candidate&apos;s profile, and each one
                carries its own scoring rubric. The prompts are plain text in the repo.
              </p>
              <ul className="space-y-3">
                {[
                  ["Rubric per question", "Excellent, good and needs-work criteria stored with each question"],
                  ["Follow-up generator", "Recruiters can generate a probing follow-up from any answer"],
                  ["Open source", "Fork it, modify the prompts, run it yourself"],
                ].map(([title, text]) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-accent text-xs">✓</span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      <strong className="text-foreground">{title}</strong> — {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-secondary/50 rounded-2xl p-6 border border-border">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Interviewer</p>
                  <p className="text-xs text-muted-foreground">Illustrative example</p>
                </div>
              </div>
              <div className="space-y-3 font-mono text-sm">
                <div className="p-3 rounded-lg bg-background border border-border">
                  <p className="text-muted-foreground">
                    <span className="text-accent">Question:</span> Walk me through how you would debug a slow database query in production.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-background border border-border">
                  <p className="text-muted-foreground">
                    <span className="text-foreground">Candidate:</span> I&apos;d start with the query plan and check for missing indexes...
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Evaluation against the rubric:</p>
                  <Badge variant="secondary" className="text-xs">Score 0-10 plus per-criterion feedback</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
