import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Hind_Siliguri } from "next/font/google";
import ThemeWrapper from "@/components/ThemeWrapper";
import { CookieBanner } from "@/components/CookieBanner";
import "@/app/globals.css";
import { validateEnv } from "@/lib/env-validation";

// Validate environment variables at startup
if (process.env.NODE_ENV === "production") {
  validateEnv();
}

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["300", "400", "500", "600", "700"] });
const hindSiliguri = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  variable: "--font-hind-siliguri",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://internbd.com"),
  title: "InternBD - Find Your First Internship in Bangladesh",
  description: "Discover the best internships in Bangladesh for students and fresh graduates. Software, Marketing, Design, Finance, HR, Data/AI and more.",
  keywords: ["internship bangladesh", "internship dhaka", "internship chittagong", "student internship", "fresh graduate"],
  openGraph: {
    title: "InternBD - Find Your First Internship in Bangladesh",
    description: "Discover the best internships in Bangladesh for students and fresh graduates.",
    type: "website",
    url: "https://internbd.com",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className={`${hindSiliguri.variable} font-sans antialiased`}>
        <ThemeWrapper>{children}</ThemeWrapper>
        <CookieBanner />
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
                "sameAs": [
                  "https://facebook.com/internbd",
                  "https://linkedin.com/company/internbd",
                  "https://twitter.com/internbd",
                ],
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