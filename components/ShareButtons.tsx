"use client";

import { useState } from "react";
import { MessageCircle, Facebook, Linkedin, Twitter, Link2, Check, Copy } from "lucide-react";

interface ShareButtonsProps {
  url: string;
  title: string;
  company?: string;
  location?: string;
  deadline?: string;
  variant?: "full" | "icons";
}

export function ShareButtons({ url, title, company, location, deadline, variant = "full" }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [captionCopied, setCaptionCopied] = useState(false);
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");

  const headline = company ? `${title} at ${company}` : title;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${headline} — ${shareUrl}`)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(headline)}&url=${encodeURIComponent(shareUrl)}`;

  let siteOrigin = "https://internbd.com";
  try {
    siteOrigin = new URL(shareUrl).origin;
  } catch {
    // shareUrl is not a parseable absolute URL; keep fallback origin
  }

  const locationLine = [location, "Internship"].filter(Boolean).join(" · ");
  const caption = [
    headline,
    locationLine,
    `Apply by: ${deadline ?? "see post"}`,
    "",
    `Find more internships in Bangladesh: ${siteOrigin}`,
    "",
    "#InternshipBD #HiringNow #Bangladesh #StudentJobs #Internship",
  ].join("\n");

  async function copyText(text: string, setState: (value: boolean) => void, duration = 2000) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable
    }
    setState(true);
    window.setTimeout(() => setState(false), duration);
  }

  function copyLink() {
    void copyText(shareUrl, setCopied, 2000);
  }

  function copyCaption() {
    void copyText(caption, setCaptionCopied, 3000);
  }

  if (variant === "icons") {
    const iconBtnClass =
      "inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors duration-150 hover:bg-secondary";
    const iconClass = "h-[18px] w-[18px]";
    return (
      <div className="flex items-center gap-2">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Share InternBD on WhatsApp" className={iconBtnClass}>
          <MessageCircle className={iconClass} />
        </a>
        <a href={facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Share InternBD on Facebook" className={iconBtnClass}>
          <Facebook className={iconClass} />
        </a>
        <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="Share InternBD on LinkedIn" className={iconBtnClass}>
          <Linkedin className={iconClass} />
        </a>
        <a href={xUrl} target="_blank" rel="noopener noreferrer" aria-label="Share InternBD on X" className={iconBtnClass}>
          <Twitter className={iconClass} />
        </a>
        <button type="button" onClick={copyLink} aria-label="Copy InternBD link" className={iconBtnClass}>
          {copied ? <Check className={iconClass} /> : <Link2 className={iconClass} />}
        </button>
      </div>
    );
  }

  const btnClass =
    "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary";
  const iconClass = "h-[18px] w-[18px] shrink-0";

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-2">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
          <MessageCircle className={iconClass} /> WhatsApp
        </a>
        <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
          <Facebook className={iconClass} /> Facebook
        </a>
        <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
          <Linkedin className={iconClass} /> LinkedIn
        </a>
        <a href={xUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
          <Twitter className={iconClass} /> X
        </a>
        <button type="button" onClick={copyLink} className={`${btnClass} col-span-2`}>
          {copied ? <Check className={iconClass} /> : <Link2 className={iconClass} />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <button
        type="button"
        onClick={copyCaption}
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:bg-secondary"
      >
        <Copy className={iconClass} />
        {captionCopied ? "Caption copied — paste anywhere (Facebook, LinkedIn, Instagram)" : "Copy post text"}
      </button>
    </div>
  );
}
