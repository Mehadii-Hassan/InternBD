"use client";

import { useState } from "react";
import { toggleSaved, isSaved } from "@/lib/storage";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookmarkButtonProps {
  internshipId: string;
  className?: string;
}

export function BookmarkButton({ internshipId, className }: BookmarkButtonProps) {
  const [saved, setSaved] = useState<boolean>(isSaved(internshipId));

  function handleClick() {
    const nowSaved = toggleSaved(internshipId);
    setSaved(nowSaved);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-lg transition-[color,background-color,transform] duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
        saved ? "text-primary" : "text-muted-foreground hover:text-foreground",
        className
      )}
      aria-label={saved ? "Remove bookmark" : "Bookmark"}
    >
      <Bookmark
        className="h-5 w-5"
        aria-hidden="true"
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}