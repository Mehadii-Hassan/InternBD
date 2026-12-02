"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getActiveSponsorBanners } from "@/lib/actions/internships-public";
import Image from "next/image";

interface SponsorBanner {
  id: string;
  image_url: string;
  link_url: string;
  position: "listings" | "detail" | "both";
}

interface SponsorBannerSlotProps {
  position: "listings" | "detail";
}

export function SponsorBannerSlot({ position }: SponsorBannerSlotProps) {
  const [banner, setBanner] = useState<SponsorBanner | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    async function fetchBanner() {
      try {
        const result = await getActiveSponsorBanners(position);
        if (result.banner && !result.error) {
          setBanner(result.banner);
        }
      } catch {
        // Silently fail
      }
    }
    fetchBanner();
  }, [position]);

  if (!banner || dismissed) return null;

  return (
    <div className="mb-6 bg-card border border-border rounded-xl overflow-hidden">
      <a
        href={banner.link_url}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative group"
      >
        <Image
          fill
          src={banner.image_url}
          alt="Sponsor banner"
          className="w-full h-auto max-h-48 object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute top-2 right-2 flex gap-1">
          <a
            href={banner.link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 bg-background/80 backdrop-blur rounded-full hover:bg-background transition-colors"
            aria-label="Open sponsor link"
          >
            <span className="w-4 h-4">↗</span>
          </a>
          <button
            onClick={() => setDismissed(true)}
            className="p-1.5 bg-background/80 backdrop-blur rounded-full hover:bg-background transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </a>
    </div>
  );
}