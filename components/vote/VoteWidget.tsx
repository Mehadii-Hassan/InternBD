"use client";

import { useState, useEffect, useCallback } from "react";
import { ThumbsUp, ThumbsDown, ShieldAlert } from "lucide-react";
import { voteOnInternship } from "@/lib/actions/internships";
import { cn } from "@/lib/utils";

interface VoteWidgetProps {
  internshipId: string;
  currentRealVotes?: number;
  currentFakeVotes?: number;
  className?: string;
  compact?: boolean;
}

export function VoteWidget({
  internshipId,
  currentRealVotes = 0,
  currentFakeVotes = 0,
  className,
  compact = false,
}: VoteWidgetProps) {
  const [voterHash, setVoterHash] = useState<string>("");
  const [myVote, setMyVote] = useState<"real" | "fake" | null>(null);
  const [realVotes, setRealVotes] = useState(currentRealVotes);
  const [fakeVotes, setFakeVotes] = useState(currentFakeVotes);
  const [submitting, setSubmitting] = useState(false);
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState("");
  const [voteMessage, setVoteMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let hash = localStorage.getItem("internbd_voter_hash");
    if (!hash) {
      hash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("internbd_voter_hash", hash);
    }
    setVoterHash(hash);
  }, []);

  useEffect(() => {
    setRealVotes(currentRealVotes);
    setFakeVotes(currentFakeVotes);
  }, [currentRealVotes, currentFakeVotes]);

  const total = realVotes + fakeVotes;
  const realPct = total > 0 ? Math.round((realVotes / total) * 100) : 0;
  const fakePct = total > 0 ? Math.round((fakeVotes / total) * 100) : 0;

  let trustBadge: "community-trusted" | "no-votes" | "disputed" | "likely-fake" = "no-votes";
  if (total > 0) {
    const fakeShare = fakeVotes / total;
    if (total >= 5 && fakeShare >= 0.6) trustBadge = "likely-fake";
    else if (total >= 5 && fakeShare <= 0.2) trustBadge = "community-trusted";
    else trustBadge = "disputed";
  }

  const trustText =
    total === 0
      ? "No votes yet. Be the first to vote."
      : trustBadge === "likely-fake"
      ? `Community: mostly fake (${total} votes)`
      : trustBadge === "community-trusted"
      ? `Community: mostly real (${total} votes)`
      : `Community: mixed (${total} votes)`;

  const handleVote = useCallback(
    async (vote: "real" | "fake") => {
      if (!voterHash) return;
      setSubmitting(true);
      setVoteMessage(null);

      const formData = new FormData();
      formData.append("internship_id", internshipId);
      formData.append("vote", vote);
      formData.append("reason", vote === "fake" && showReason ? reason : "");
      formData.append("voter_hash", voterHash);

      try {
        const result = await voteOnInternship(formData);
        if (result.error) {
          setVoteMessage({ type: "error", text: result.error });
        } else {
          setMyVote(vote);
          setRealVotes(result.real_votes ?? 0);
          setFakeVotes(result.fake_votes ?? 0);
          setVoteMessage({ type: "success", text: `Voted ${vote}!` });
          if (showReason) setShowReason(false);
          if (reason) setReason("");
        }
      } catch {
        setVoteMessage({ type: "error", text: "Failed to vote. Try again." });
      } finally {
        setSubmitting(false);
      }
    },
    [internshipId, voterHash, showReason, reason]
  );

  const buttonBase = cn(
    "inline-flex flex-1 items-center justify-center gap-2 rounded-lg border font-medium transition-colors duration-150 disabled:opacity-60",
    compact ? "h-9 text-sm" : "h-11 text-base"
  );
  const realClass = cn(
    buttonBase,
    myVote === "real"
      ? "border-primary bg-primary/10 text-primary"
      : "border-border text-foreground hover:bg-secondary"
  );
  const fakeClass = cn(
    buttonBase,
    myVote === "fake"
      ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-400"
      : "border-border text-foreground hover:bg-secondary"
  );

  return (
    <div className={cn("rounded-xl border border-border bg-card", compact ? "p-3" : "p-5", className)}>
      {voteMessage && (
        <div
          className={cn(
            "mb-3 rounded-lg border px-3 py-2 text-sm",
            voteMessage.type === "success"
              ? "border-border text-foreground"
              : "border-red-200 text-red-700 dark:border-red-900 dark:text-red-400"
          )}
        >
          {voteMessage.text}
        </div>
      )}

      {!compact && (
        <h3 className="text-base font-semibold text-foreground">Is this internship real?</h3>
      )}

      <div className={cn("flex", compact ? "gap-2" : "mt-4 gap-3")}>
        <button
          type="button"
          onClick={() => handleVote("real")}
          disabled={submitting || myVote === "real"}
          className={realClass}
        >
          <ThumbsUp className="h-4 w-4" />
          <span>Looks Real</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setShowReason(true);
            handleVote("fake");
          }}
          disabled={submitting || myVote === "fake"}
          className={fakeClass}
        >
          <ThumbsDown className="h-4 w-4" />
          <span>Looks Fake</span>
        </button>
      </div>

      <div className={cn("h-1.5 overflow-hidden rounded-full bg-secondary", compact ? "mt-3" : "mt-4")}>
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-200"
          style={{ width: `${realPct}%` }}
        />
      </div>

      {total > 0 && !compact && (
        <div className="mt-2 flex justify-between text-sm text-muted-foreground">
          <span>{realVotes} real ({realPct}%)</span>
          <span>{fakeVotes} fake ({fakePct}%)</span>
        </div>
      )}

      {total > 0 && compact && (
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{realVotes} real</span>
          <span>{fakeVotes} fake</span>
        </div>
      )}

      {!compact && <p className="mt-3 text-sm text-muted-foreground">{trustText}</p>}

      {showReason && myVote === "fake" && (
        <div className="mt-3">
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Why do you think it's fake?
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary"
          >
            <option value="">Select a reason</option>
            <option value="asked_money">Asked for money or payment</option>
            <option value="no_company_info">No company information</option>
            <option value="suspicious_contact">Suspicious contact details</option>
            <option value="other">Other</option>
          </select>
        </div>
      )}

      {!compact && (
        <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Never pay to apply. Real employers never ask for money.</p>
        </div>
      )}
    </div>
  );
}
