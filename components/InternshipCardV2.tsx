"use client";

import Link from "next/link";
import { BookmarkButton } from "@/components/BookmarkButton";
import { VoteWidget } from "@/components/vote/VoteWidget";
import { MapPin, Clock } from "lucide-react";
import type { Internship } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InternshipCardV2Props {
  internship: Internship;
}

function badgeColorForCompany(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hues = [170, 190, 210, 230, 250, 270, 290, 310, 330, 350];
  return hues[Math.abs(hash) % hues.length];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatPostedTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function InternshipCardV2({ internship }: InternshipCardV2Props) {
  const deadlineDate = new Date(internship.deadline);
  const now = new Date();
  const daysLeft = Math.ceil(
    (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  const isUrgent = daysLeft <= 7 && daysLeft > 0;
  const isCritical = daysLeft <= 3 && daysLeft > 0;
  const isExpired = daysLeft <= 0;

  const totalVotes = internship.real_votes + internship.fake_votes;
  const fakeShare = totalVotes > 0 ? internship.fake_votes / totalVotes : 0;
  const isLikelyFake = totalVotes >= 5 && fakeShare >= 0.6;
  const isVerified = internship.is_verified;
  const isFeatured = internship.is_featured;

  const badgeHue = badgeColorForCompany(internship.company_name);

  const realPercent = totalVotes > 0 ? (internship.real_votes / totalVotes) * 100 : 0;
  const fakePercent = totalVotes > 0 ? (internship.fake_votes / totalVotes) * 100 : 0;

  const cardClass = cn(
    "bg-card border border-border rounded-lg overflow-hidden flex flex-col h-full transition-all duration-200 group-hover:border-primary/30 group-hover:shadow-sm group-hover:-translate-y-1 animate-fade-in-up"
  );

  return (
    <div className={cardClass} style={{ animationDelay: `${Math.random() * 0.2}s` } as React.CSSProperties}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-md flex items-center justify-center text-[10px] font-bold",
              `bg-hsl(${badgeHue} 40% 85%)`,
              `text-hsl(${badgeHue} 60% 35%)`
            )}>
              {getInitials(internship.company_name)}
            </div>
            <div>
              <p className="text-xs font-medium text-foreground/60 leading-none">{internship.company_name}</p>
              <p className="text-[10px] text-muted-foreground leading-none">{formatPostedTime(internship.created_at)}</p>
            </div>
          </div>
          <BookmarkButton internshipId={internship.id} className="p-1" />
        </div>

        <div className="flex flex-wrap items-center gap-1 mb-2">
          {isFeatured && <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border border-yellow-200/50 dark:border-yellow-900/40">Featured</span>}
          {internship.is_sample && <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/40">Sample</span>}
          {isVerified && <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-primary text-primary-foreground">Verified</span>}
          {isLikelyFake && !isVerified && <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-destructive text-destructive">Likely Fake</span>}
        </div>

        <div className="flex items-center gap-1.5 mb-2">
          <span className={cn("px-2 py-0.5 rounded text-[9px] font-medium", internship.is_paid === "Paid" ? "bg-green-200 dark:bg-green-800/50 text-green-900 dark:text-green-100" : "bg-amber-200 dark:bg-amber-800/50 text-amber-900 dark:text-amber-100")}>
            {internship.is_paid}
          </span>
          <span className="px-2 py-0.5 rounded text-[9px] font-medium bg-secondary text-foreground/60">{internship.work_mode}</span>
        </div>

        <Link href={`/internship/${internship.id}`} className="block">
          <h3 className="font-semibold text-foreground text-bangla line-clamp-2 mb-2 text-sm group-hover:text-primary transition-colors">{internship.title}</h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 flex-wrap">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" /><span>{internship.location}</span></span>
            {internship.department && (<><span className="w-px h-3 bg-border mx-1" /><span className="flex items-center gap-1"><span className="w-3 h-3" /><span>{internship.department}</span></span></>)}
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 shrink-0" /><span>{internship.duration}</span></span>
          </div>
        </Link>

        {totalVotes > 0 && (
          <div className="mb-3">
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-1">
              <span className="text-green-600 dark:text-green-400 font-medium">{internship.real_votes}</span><span>Real</span>
              <span className="w-px h-3 bg-border mx-1" />
              <span className="text-red-600 dark:text-red-400 font-medium">{internship.fake_votes}</span><span>Fake</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-green-500" style={{ width: `${realPercent}%` }} />
              <div className="h-full bg-red-500" style={{ width: `${fakePercent}%` }} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] pt-2 border-t border-border/50">
          <span className={cn("px-2 py-0.5 rounded font-bold tabular-nums", isExpired ? "bg-destructive/20 text-destructive dark:text-destructive/30" : isCritical ? "bg-accent/20 text-accent dark:text-accent/80" : isUrgent ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300" : "bg-green-200 dark:bg-green-800/50 text-green-900 dark:text-green-100")}>
            {isExpired ? "Expired" : isCritical ? "3 days" : isUrgent ? "7 days" : `${daysLeft} days`}
          </span>
          <span className="font-medium text-foreground">{internship.stipend}</span>
        </div>
      </div>

      <div className="border-t border-border/50 bg-secondary/30 p-3">
        <VoteWidget internshipId={internship.id} currentRealVotes={internship.real_votes} currentFakeVotes={internship.fake_votes} compact />
      </div>
    </div>
  );
}