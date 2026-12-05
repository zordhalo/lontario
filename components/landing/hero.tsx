"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Github } from "lucide-react";
import { useEffect, useState } from "react";

export function Hero() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px]" />
        {/* Additional decorative mesh */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-accent/5 to-transparent rounded-full blur-[80px]" />
      </div>
      
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 py-16 sm:py-20 text-center">
        {/* Badge with animation */}
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border mb-8 ${mounted ? 'animate-fade-in stagger-1' : 'opacity-0'}`}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
          <span className="text-sm text-muted-foreground">An open-source AI hiring pipeline, built as a portfolio project</span>
        </div>
        
        {/* Headline with animation */}
        <h1 className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground max-w-5xl mx-auto text-balance ${mounted ? 'animate-fade-in-up stagger-2' : 'opacity-0'}`}>
          Screen candidates faster with an AI-assisted hiring pipeline
        </h1>
        
        {/* Subtitle with animation */}
        <p className={`mt-8 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty ${mounted ? 'animate-fade-in-up stagger-3' : 'opacity-0'}`}>
          Lontario parses résumés, scores candidates against a job, generates interview questions
          with scoring rubrics, and tracks everyone on a Kanban board. It is a working build to read
          and run, not a hosted product.
        </p>
        
        {/* CTAs with animation and improved hierarchy */}
        <div className={`mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 ${mounted ? 'animate-fade-in-up stagger-4' : 'opacity-0'}`}>
          <Link href="/jobs">
            <Button
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 h-12 text-base font-semibold shadow-lg shadow-accent/20 btn-lift"
            >
              See open roles
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="https://github.com/zordhalo/lontario" target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              size="lg"
              className="px-8 h-12 text-base border-border hover:border-accent/50 hover:bg-accent/5 hover:text-accent transition-all bg-transparent"
            >
              <Github className="mr-2 h-4 w-4" />
              View source
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
