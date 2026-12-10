"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getActiveSponsorBanners } from "@/lib/actions/internships-public";
import Image from "next/image";

export interface SponsorBanner {
  id: string;
  image_url: string;
  link_url: string;
  position: "listings" | "detail" | "both";
}

interface SponsorBannerSlotProps {
  position: "listings" | "detail";
  serverBanner?: SponsorBanner | null;
}

export function SponsorBannerSlot({ position, serverBanner }: SponsorBannerSlotProps) {
  const [clientBanner, setClientBanner] = useState<SponsorBanner | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (serverBanner !== undefined) return;
    async function fetchBanner() {
      try {
        const result = await getActiveSponsorBanners(position);
        if (result.banner && !result.error) {
          setClientBanner(result.banner);
        }
      } catch {
        // Silently fail
      }
    }
    fetchBanner();
  }, [position, serverBanner]);

  const banner = serverBanner !== undefined ? serverBanner : clientBanner;

  if (!banner || dismissed) return null;

  return (
    <div className="relative mb-6 overflow-hidden rounded-xl border border-border bg-card">
      <a
        href={banner.link_url}
        target="_blank"
        rel="noopener noreferrer"
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Sponsor banner"
      >
        <div className="relative h-40 sm:h-48">
          <Image
            fill
            src={banner.image_url}
            alt="Sponsor banner"
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 1200px"
          />
        </div>
      </a>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Dismiss banner"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}