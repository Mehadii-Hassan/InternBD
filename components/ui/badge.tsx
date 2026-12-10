"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const Badge = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span"> & {
    variant?: "default" | "secondary" | "destructive" | "outline";
  }
>(({ className, variant = "default", ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2 text-xs font-medium transition-colors duration-150",
        variant === "default" && "border-transparent bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900",
        variant === "secondary" && "border-transparent bg-secondary text-slate-700 dark:text-slate-300",
        variant === "destructive" && "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400",
        variant === "outline" && "border-border bg-transparent text-slate-600 dark:text-slate-400",
        className
      )}
      {...props}
    />
  );
});
Badge.displayName = "Badge";

export { Badge };
