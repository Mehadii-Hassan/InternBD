"use client";

import Link from "next/link";
import { BadgeCheck, Building2, Clock3, Globe, MapPin } from "lucide-react";
import { BookmarkButton } from "@/components/BookmarkButton";
import type { Internship } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InternshipCardV2Props {
  internship: Internship;
}

function getInitials(name: string) {
  const initials = (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return initials || "?";
}

function daysUntilDeadline(deadline: string, now: Date) {
  const target = new Date(deadline);
  const a = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((a - b) / (1000 * 60 * 60 * 24));
}

export function InternshipCardV2({ internship }: InternshipCardV2Props) {
  const now = new Date();
  const daysLeft = daysUntilDeadline(internship.deadline, now);

  const totalVotes = internship.real_votes + internship.fake_votes;
  const fakeShare = totalVotes > 0 ? internship.fake_votes / totalVotes : 0;
  const isLikelyFake =
    (totalVotes >= 5 && fakeShare >= 0.6) || internship.trust_score < 0;

  const featuredExpiry = (
    internship as Internship & {
      featured_expires_at?: string | null;
      featured_until?: string | null;
    }
  ).featured_expires_at ?? (
    internship as Internship & { featured_until?: string | null }
  ).featured_until;
  const isFeatured =
    internship.is_featured &&
    (!featuredExpiry || new Date(featuredExpiry).getTime() > now.getTime());
  const isVerified = internship.is_verified;

  const isPaid = internship.is_paid === "Paid";
  const stipendText = (internship.stipend || "").replace(/\s+/g, " ").trim();

  let deadlineLabel: string;
  let deadlineClass: string;
  if (daysLeft < 0) {
    deadlineLabel = "Expired";
    deadlineClass = "text-muted-foreground";
  } else if (daysLeft === 0) {
    deadlineLabel = "Last day";
    deadlineClass = "font-medium text-destructive";
  } else if (daysLeft <= 3) {
    deadlineLabel = `${daysLeft}d left`;
    deadlineClass = "font-medium text-destructive";
  } else if (daysLeft <= 7) {
    deadlineLabel = `${daysLeft}d left`;
    deadlineClass = "font-medium text-amber-700 dark:text-amber-400";
  } else {
    deadlineLabel = `${daysLeft}d left`;
    deadlineClass = "text-muted-foreground";
  }

  const ModeIcon = internship.work_mode === "Remote" ? Globe : Building2;

  return (
    <div className="group relative flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700">
      <Link
        href={`/internship/${internship.id}`}
        aria-label={internship.title}
        className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />

      <div className="pointer-events-none relative z-[1] flex h-full flex-col">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[13px] font-semibold text-muted-foreground dark:bg-slate-800"
          >
            {getInitials(internship.company_name)}
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <p className="break-words text-sm font-medium text-muted-foreground">
              {internship.company_name}
            </p>
            {isLikelyFake ? (
              <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-destructive/30 bg-destructive/10 px-2 text-xs font-medium text-destructive">
                Likely fake
              </span>
            ) : isFeatured ? (
              <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium text-foreground">
                Featured
              </span>
            ) : isVerified ? (
              <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-border bg-secondary px-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <BadgeCheck className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                Verified
              </span>
            ) : null}
          </div>
          <BookmarkButton
            internshipId={internship.id}
            className="pointer-events-auto relative z-10 -mr-2 -mt-2 shrink-0"
          />
        </div>

        <h3 className="mt-3 min-h-[52px] line-clamp-2 text-lg font-semibold leading-snug text-foreground">
          {internship.title}
        </h3>

        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            {internship.location}
          </span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1.5">
            <ModeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {internship.work_mode}
          </span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {internship.duration}
          </span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {isPaid && stipendText ? (
            <span className="min-w-0 truncate text-[15px] font-medium text-foreground" title={stipendText}>
              {stipendText}
            </span>
          ) : (
            <span className="shrink-0 text-sm text-muted-foreground">
              {isPaid ? "Paid" : "Unpaid"}
            </span>
          )}
          <span className={cn("shrink-0 text-sm", deadlineClass)}>{deadlineLabel}</span>
        </div>
      </div>
    </div>
  );
}