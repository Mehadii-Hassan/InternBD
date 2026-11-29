"use client";

import { useEffect, useState } from "react";

export function Skeleton({ className = "", ...props }: { className?: string; [key: string]: any }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  return (
    <div
      className={[
        "animate-pulse rounded-md bg-muted",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    />
  );
}
