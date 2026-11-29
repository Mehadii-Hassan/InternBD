"use client";

import { Search, Building2, Link as LinkIcon, X, AlertCircle, FileText, RefreshCw } from "lucide-react";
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
    md: "py-16",
    lg: "py-24",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      <div className={cn("w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6", size === "sm" && "w-12 h-12", size === "lg" && "w-24 h-24")}>
        {icon || (
          <Search className={cn("w-8 h-8 text-muted-foreground", size === "sm" && "w-6 h-6", size === "lg" && "w-12 h-12")} />
        )}
      </div>
      <h3 className={cn("text-lg font-medium text-foreground mb-2", size === "sm" && "text-base", size === "lg" && "text-xl")}>
        {title}
      </h3>
      <p className={cn("text-sm text-muted-foreground mb-6 max-w-sm mx-auto", size === "sm" && "text-xs", size === "lg" && "text-base")}>
        {description}
      </p>
      {action && (
        <a
          href={action.href}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          {action.label}
          <LinkIcon className="w-4 h-4" />
        </a>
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

export function LoadingState({ title, description, size = "md", variant = "spinner" }: LoadingStateProps) {
  const sizeClasses = {
    sm: "py-8",
    md: "py-16",
    lg: "py-24",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      {variant === "spinner" && (
        <div className={cn("w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4", size === "sm" && "w-6 h-6", size === "lg" && "w-12 h-12")} />
      )}
      {variant === "dots" && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      )}
      {variant === "skeleton" && (
        <div className="space-y-3 max-w-md mx-auto mb-4">
          <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
          <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
          <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
        </div>
      )}
      {title && <h3 className="text-lg font-medium text-foreground mb-2">{title}</h3>}
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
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
    md: "py-16",
    lg: "py-24",
  };

  return (
    <div className={cn("text-center", sizeClasses[size])}>
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
        <AlertCircle className="w-8 h-8 text-destructive" />
      </div>
      {code && (
        <p className="text-3xl font-bold text-destructive mb-2">{code}</p>
      )}
      <h3 className="text-lg font-medium text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">{description}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function InternshipSkeleton() {
  return (
    <div className="bg-card border border-input rounded-lg overflow-hidden flex flex-col h-full animate-pulse">
      <div className="aspect-video bg-muted" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-1/4 bg-muted rounded" />
        <div className="h-5 w-3/4 bg-muted rounded" />
        <div className="h-4 w-1/2 bg-muted rounded" />
        <div className="h-4 w-1/3 bg-muted rounded" />
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 bg-muted rounded" />
          <div className="h-5 w-20 bg-muted rounded" />
        </div>
        <div className="h-4 w-1/4 bg-muted rounded" />
      </div>
    </div>
  );
}

export function InternshipListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <InternshipSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-1/4 bg-muted rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <InternshipSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}