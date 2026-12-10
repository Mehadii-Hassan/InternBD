
export default function AboutPage() {
  return (
    <main className="bg-background">
      <a href="#content" className="skip-link">Skip to content</a>

      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-[720px] mb-10">
            <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-4" id="content">
              About InternBD
            </h1>
            <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Bangladesh's trusted platform for discovering verified internships. We connect students
              and fresh graduates with real opportunities across the country.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-card border border-border rounded-xl p-5 sm:p-6 hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">Verified Listings</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every internship is reviewed before publication. We flag suspicious listings and
                remove fake postings to keep the platform safe.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 sm:p-6 hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">Community Trust</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Students vote on whether listings look real or fake. Community trust badges help
                you identify genuine opportunities at a glance.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 sm:p-6 hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">Free for Everyone</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Posting and browsing internships is always free. No hidden fees, no application
                charges, no premium tiers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16 border-t border-border">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-[760px]">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla">Our Mission</h2>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
                Finding your first internship shouldn't be harder than the internship itself.
                InternBD was built to give Bangladeshi students a single, trustworthy place to
                discover opportunities — without application fees, without fake listings, without
                nonsense.
              </p>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
                We believe every student deserves a fair shot at real work experience. That's why
                we verify listings, surface community trust signals, and keep the platform open to
                all employers — big and small.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 mt-10">
              <div className="flex items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Real deadlines</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Every listing shows exactly how many days are left to apply.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">All of Bangladesh</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    From Dhaka to Chattogram, Sylhet to Khulna — opportunities across all divisions.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Direct applications</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Apply through company websites or direct email — no middlemen, no fees.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Student-built</h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Built with input from students who've been through the internship search.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
