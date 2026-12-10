
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-6">Terms of Service</h1>
        
        <div className="text-base leading-relaxed space-y-6 text-slate-600 dark:text-slate-400">
          <p>Last updated: November 2026</p>
          
          <p>
            Welcome to InternBD. By accessing or using our website, you agree to be bound by these Terms of Service.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">1. Use of the Site</h2>
          <p>
            InternBD is a free internship discovery platform. You may use the site to search for internships, save bookmarks, and submit internship postings. You agree not to misuse the site or attempt to bypass security measures.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">2. Internship Listings</h2>
          <p>
            Internship listings are provided by companies, HR departments, and scraped from public sources. We do not guarantee the accuracy or completeness of any listing. Always verify opportunities directly with the company before applying.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">3. No Fees</h2>
          <p>
            InternBD is free for students and fresh graduates. You should never pay to apply for an internship. If a listing asks for money, report it immediately.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">4. Limitation of Liability</h2>
          <p>
            InternBD is not responsible for any loss, damage, or inconvenience caused by using the site or relying on any internship listing.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">5. Contact</h2>
          <p>
            For questions about these Terms, contact us at legal@internbd.com.
          </p>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <Link href="/" className="text-primary hover:text-primary/90 font-medium">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
