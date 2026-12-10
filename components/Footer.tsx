import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ShareButtons } from "@/components/ShareButtons";

const linkClass =
  "flex min-h-11 items-center py-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground lg:min-h-0";
const headingClass = "mb-3 text-sm font-semibold text-foreground";

export function Footer() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://internbd.com");

  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              aria-label="InternBD home"
              className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Free internship discovery for students and fresh graduates in Bangladesh.
            </p>
            <div className="mt-4">
              <p className="text-sm font-medium text-foreground">Share InternBD</p>
              <div className="mt-2">
                <ShareButtons variant="icons" url={siteUrl} title="Find internships in Bangladesh on InternBD" />
              </div>
            </div>
          </div>

          <nav aria-label="Explore">
            <h3 className={headingClass}>Explore</h3>
            <ul className="space-y-1">
              <li><Link href="/internships" className={linkClass}>Internships</Link></li>
              <li><Link href="/companies" className={linkClass}>Companies</Link></li>
              <li><Link href="/categories" className={linkClass}>Categories</Link></li>
              <li><Link href="/locations" className={linkClass}>Locations</Link></li>
              <li><Link href="/saved" className={linkClass}>Saved</Link></li>
            </ul>
          </nav>

          <nav aria-label="Employers">
            <h3 className={headingClass}>Employers</h3>
            <ul className="space-y-1">
              <li><Link href="/post" className={linkClass}>Post an internship</Link></li>
              <li><Link href="/for-employers" className={linkClass}>For employers</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h3 className={headingClass}>Legal</h3>
            <ul className="space-y-1">
              <li><Link href="/about" className={linkClass}>About</Link></li>
              <li><Link href="/faq" className={linkClass}>FAQ</Link></li>
              <li><Link href="/privacy" className={linkClass}>Privacy</Link></li>
              <li><Link href="/terms" className={linkClass}>Terms</Link></li>
              <li><Link href="/safety-tips" className={linkClass}>Safety tips</Link></li>
              <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground">
            InternBD &copy; {new Date().getFullYear()}. Free internship discovery for Bangladeshi students.
          </p>
        </div>
      </div>
    </footer>
  );
}