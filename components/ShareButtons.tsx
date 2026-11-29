"use client";

import { Share2, Mail, Link as LinkIcon, Copy } from "lucide-react";

interface ShareButtonsProps {
  url: string;
  title: string;
}

export function ShareButtons({ url, title }: ShareButtonsProps) {
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(title + " " + url)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  function copyLink() {
    navigator.clipboard.writeText(url);
  }

  function sendEmail() {
    window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-700 text-white text-sm font-medium hover:bg-green-800 transition-colors"
      >
        <Share2 className="w-4 h-4" /> WhatsApp
      </a>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-800 text-white text-sm font-medium hover:bg-blue-900 transition-colors"
      >
        <Share2 className="w-4 h-4" /> Facebook
      </a>
      <button
        onClick={copyLink}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
      >
        <Copy className="w-4 h-4" /> Copy
      </button>
      <button
        onClick={sendEmail}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
      >
        <Mail className="w-4 h-4" /> Email
      </button>
    </div>
  );
}