"use client";

import { CircleAlert, Search } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    href: string;
  };
  size?: "sm" | "md" | "lg";
}

export function EmptyState({ title, description, icon, action, size = "md" }: EmptyStateProps) {
  const sizeClasses = {
    sm: "py-8",
    md: "py-12",
    lg: "py-16",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center">
        {icon || <Search className="h-10 w-10 text-slate-400" strokeWidth={1.5} />}
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

interface LoadingStateProps {
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  variant?: "spinner" | "skeleton" | "dots";
}

export function LoadingState({ title, description, size = "md", variant = "skeleton" }: LoadingStateProps) {
  const sizeClasses = {
    sm: "py-8",
    md: "py-12",
    lg: "py-16",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      {variant === "spinner" && (
        <div className={cn("mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 dark:border-slate-700 dark:border-t-slate-300", size === "sm" && "h-6 w-6", size === "lg" && "h-10 w-10")} />
      )}
      {(variant === "skeleton" || variant === "dots") && (
        <div className="mx-auto mb-4 max-w-md space-y-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      )}
      {title && <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>}
      {description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  description: string;
  code?: number;
  onRetry?: () => void;
  retryLabel?: string;
  size?: "sm" | "md" | "lg";
}

export function ErrorState({ title, description, code, onRetry, retryLabel = "Try again", size = "md" }: ErrorStateProps) {
  const sizeClasses = {
    sm: "py-8",
    md: "py-12",
    lg: "py-16",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      <CircleAlert className="mx-auto h-10 w-10 text-slate-400" strokeWidth={1.5} />
      {code && <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{code}</p>}
      <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-3", className)}>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  );
}

export function InternshipSkeleton() {
  return (
    <div className="flex h-[180px] flex-col space-y-3 rounded-xl border border-border bg-card p-5">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="mt-auto flex items-center gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function InternshipListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <InternshipSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <Skeleton className="h-8 w-1/4" />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <InternshipSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
