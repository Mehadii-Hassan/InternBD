import type { Metadata } from "next";
import ThemeWrapper from "@/components/ThemeWrapper";
import "@/app/globals.css";
import { Inter, Hind_Siliguri } from "next/font/google";
import { validateEnv } from "@/lib/env-validation";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const hindSiliguri = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], variable: "--font-hind-siliguri", display: "swap" });

// Validate environment variables at startup
if (process.env.NODE_ENV === "production") {
  validateEnv();
}

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://internbd.com");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "InternBD - Find Your First Internship in Bangladesh",
  description: "Discover the best internships in Bangladesh for students and fresh graduates. Software, Marketing, Design, Finance, HR, Data/AI and more.",
  keywords: ["internship bangladesh", "internship dhaka", "internship chittagong", "student internship", "fresh graduate"],
  openGraph: {
    title: "InternBD - Find Your First Internship in Bangladesh",
    description: "Discover the best internships in Bangladesh for students and fresh graduates.",
    type: "website",
    url: siteUrl,
    siteName: "InternBD",
    locale: "en_US",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "InternBD — Internships in Bangladesh",
    description: "Discover the best internships in Bangladesh for students and fresh graduates.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <meta name="description" content="Discover verified internships in Bangladesh for students and fresh graduates. Software, Marketing, Design, Finance, HR, Data/AI and more." />
      <body className={`${inter.variable} ${hindSiliguri.variable} font-sans antialiased`}>
        <ThemeWrapper>{children}</ThemeWrapper>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "InternBD",
                "url": "https://internbd.com",
                "logo": "https://internbd.com/images/og-image.png",
                "sameAs": [],
                "description": "Bangladesh's trusted platform for discovering verified internships.",
                "contactPoint": {
                  "@type": "ContactPoint",
                  "telephone": "+880-1XXX-XXXXXX",
                  "contactType": "customer service",
                  "email": "hello@internbd.com",
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "url": "https://internbd.com",
                "name": "InternBD",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://internbd.com/internships?q={search_term_string}",
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        ></script>
      </body>
    </html>
  );
}
