"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { formatTimeLeft } from "@/lib/utils";

type TimeLeft = ReturnType<typeof formatTimeLeft>;

function urgencyClass(timeLeft: TimeLeft) {
  if (timeLeft.expired) return "text-muted-foreground";
  if (timeLeft.days <= 3) return "text-destructive";
  if (timeLeft.days <= 7) return "text-amber-700 dark:text-amber-400";
  return "text-muted-foreground";
}

interface DeadlineBadgeProps {
  deadline: string;
  initialTimeLeft: TimeLeft;
}

export function DeadlineBadge({ deadline, initialTimeLeft }: DeadlineBadgeProps) {
  const [timeLeft, setTimeLeft] = useState(initialTimeLeft);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(formatTimeLeft(deadline));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  return (
    <span className={cn("text-sm font-medium", urgencyClass(timeLeft))}>
      {timeLeft.text}
    </span>
  );
}

interface DeadlineCountdownProps {
  deadline: string;
  initialTimeLeft: TimeLeft;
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
      <div>
        <p className="text-sm font-medium text-muted-foreground">Expired</p>
        <p className="mt-1 text-sm text-muted-foreground">Application deadline has passed</p>
      </div>
    );
  }

  const isCritical = timeLeft.days <= 3 && timeLeft.days > 0;

  return (
    <div>
      <p className="text-sm text-muted-foreground">Time left</p>
      <p className={cn("mt-1 text-lg font-semibold tabular-nums", urgencyClass(timeLeft))}>
        {timeLeft.text}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {timeLeft.days > 0 && `${timeLeft.days} day${timeLeft.days > 1 ? "s" : ""} `}
        {timeLeft.hours > 0 && `${timeLeft.hours}h `}
        {timeLeft.minutes > 0 && `${timeLeft.minutes}m`}
      </p>
      {isCritical && (
        <p className="mt-2 text-sm font-medium text-destructive">Apply soon — deadline approaching</p>
      )}
    </div>
  );
}