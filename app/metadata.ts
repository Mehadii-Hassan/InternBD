import { Metadata } from "next";

export const metadata: Metadata = {
  title: "InternBD - Find Your First Internship in Bangladesh",
  description:
    "Discover verified internships in Bangladesh. Opportunities for students and fresh graduates in Software, Marketing, Design, Finance, HR, Data/AI and more.",
  keywords: [
    "internship bangladesh",
    "internship dhaka",
    "internship chittagong",
    "student internship",
    "fresh graduate",
    "internship bd",
  ],
  authors: [{ name: "InternBD" }],
  openGraph: {
    title: "InternBD - Find Your First Internship in Bangladesh",
    description:
      "Discover verified internships in Bangladesh for students and fresh graduates.",
    url: "https://internbd.com",
    siteName: "InternBD",
    type: "website",
    locale: "en_BD",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "InternBD - Internships in Bangladesh",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "InternBD - Find Your First Internship in Bangladesh",
    description: "Discover verified internships in Bangladesh for students and fresh graduates.",
    images: ["/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};
