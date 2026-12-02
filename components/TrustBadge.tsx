"use client";

import { cn } from "@/lib/utils";

interface TrustBadgeProps {
  icon?: React.ReactNode;
  title: string;
  desc: string;
}

export function TrustBadge({ icon, title, desc }: TrustBadgeProps) {
  return (
    <div className="bg-card border border-input rounded-lg p-6 hover:bg-secondary hover:border-primary transition-colors">
      <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center text-foreground/60 mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}