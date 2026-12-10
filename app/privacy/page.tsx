
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-6">Privacy Policy</h1>
        
        <div className="text-base leading-relaxed space-y-6 text-slate-600 dark:text-slate-400">
          <p>Last updated: November 2026</p>
          
          <p>
            InternBD ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">1. Information We Collect</h2>
          <p>
            We may collect personal information such as your name, email address, and resume when you voluntarily submit it through our contact or internship posting forms. We also collect non-personal usage data through analytics.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">2. How We Use Your Information</h2>
          <p>
            We use collected information to: respond to your inquiries, display internship opportunities, improve our website, and send relevant updates (only with your consent).
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">3. Data Storage</h2>
          <p>
            Any saved bookmarks are stored locally in your browser using localStorage and are not transmitted to any server. Internship submissions are stored in our database.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">4. Third-Party Services</h2>
          <p>
            We may use third-party services such as analytics providers and advertising networks. These services may collect information according to their own privacy policies.
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-3 mt-6">5. Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal data by contacting us at privacy@internbd.com.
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
