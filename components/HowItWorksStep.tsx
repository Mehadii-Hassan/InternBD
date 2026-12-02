"use client";

import { cn } from "@/lib/utils";

interface HowItWorksStepProps {
  number: number;
  title: string;
  desc: string;
  icon?: React.ReactNode;
}

export function HowItWorksStep({ number, title, desc, icon }: HowItWorksStepProps) {
  return (
    <div className="text-center">
      <div className="relative mx-auto mb-6">
        <div className="w-16 h-16 rounded-full bg-background border border-border flex items-center justify-center mx-auto relative z-10 shadow-sm">
          {icon}
        </div>
        <div className="absolute top-8 left-1/2 w-px h-20 bg-border -translate-x-1/2 -z-10" />
        <div className="absolute -top-2 left-1/2 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold -translate-x-1/2 z-20 border-2 border-background">
          {number}
        </div>
      </div>
      <h3 className="font-semibold text-foreground mb-2 text-lg">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}