import { cn } from "@/lib/utils";

export function Logo({ className = "", wordmark = true }: { className?: string; wordmark?: boolean }) {
  if (!wordmark) return null;
  return (
    <span className={cn("inline-flex items-center text-lg font-semibold tracking-tight text-foreground", className)}>
      Intern<span className="text-primary">BD</span>
    </span>
  );
}