"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { formatTimeLeft } from "@/lib/utils";

interface DeadlineBadgeProps {
  deadline: string;
  initialTimeLeft: ReturnType<typeof formatTimeLeft>;
}

export function DeadlineBadge({ deadline, initialTimeLeft }: DeadlineBadgeProps) {
  const [timeLeft, setTimeLeft] = useState(initialTimeLeft);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(formatTimeLeft(deadline));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (timeLeft.expired) {
    return (
      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-destructive/20 text-destructive dark:text-destructive/30">
        Expired
      </span>
    );
  }

  const isUrgent = timeLeft.days <= 7 && timeLeft.days > 0;
  const isCritical = timeLeft.days <= 3 && timeLeft.days > 0;

  return (
    <span
      className={cn(
        "text-[10px] font-bold px-2 py-0.5 rounded",
        isCritical
          ? "bg-accent/20 text-accent dark:text-accent/80"
          : timeLeft.days <= 7 && timeLeft.days > 0
          ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
          : "bg-green-200 dark:bg-green-800/50 text-green-900 dark:text-green-100"
      )}
    >
      {timeLeft.text}
    </span>
  );
}

interface DeadlineCountdownProps {
  deadline: string;
  initialTimeLeft: ReturnType<typeof formatTimeLeft>;
}

export function DeadlineCountdown({ deadline, initialTimeLeft }: DeadlineCountdownProps) {
  const [timeLeft, setTimeLeft] = useState(initialTimeLeft);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(formatTimeLeft(deadline));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (timeLeft.expired) {
    return (
      <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
        <p className="text-sm font-medium text-destructive text-center">Expired</p>
        <p className="text-xs text-destructive/60 mt-1">Application deadline has passed</p>
      </div>
    );
  }

  const isUrgent = timeLeft.days <= 7 && timeLeft.days > 0;
  const isCritical = timeLeft.days <= 3 && timeLeft.days > 0;

  return (
    <div className="p-4 rounded-lg bg-secondary/50 border border-input">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">Time Left</span>
        <span
          className={cn(
            "text-lg font-bold tabular-nums",
            isCritical ? "text-accent" : timeLeft.days <= 7 ? "text-amber-600 dark:text-amber-400" : "text-green-600 dark:text-green-400"
          )}
        >
          {timeLeft.text}
        </span>
      </div>
      <div className="text-xs text-muted-foreground">
        {timeLeft.days > 0 && `${timeLeft.days} day${timeLeft.days > 1 ? "s" : ""} `}
        {timeLeft.hours > 0 && `${timeLeft.hours}h `}
        {timeLeft.minutes > 0 && `${timeLeft.minutes}m`}
      </div>
      {isCritical && (
        <p className="mt-2 text-xs text-accent text-center font-medium">Apply soon — deadline approaching!</p>
      )}
    </div>
  );
}