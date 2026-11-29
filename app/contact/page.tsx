export const dynamic = 'force-dynamic';

import { ContactForm } from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground text-bangla mb-6">Contact Us</h1>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          Have questions, feedback, or partnership inquiries? We'd love to hear from you.
          Fill out the form below and we'll get back to you as soon as possible.
        </p>

        <ContactForm />

        <div className="mt-12 pt-8 border-t">
          <h3 className="text-lg font-semibold text-foreground mb-4">Other ways to reach us</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <a href="mailto:hello@internbd.com" className="flex items-center gap-3 p-4 rounded-lg border border-input bg-card hover:bg-secondary transition-colors">
              <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-foreground">Email</p>
                <p className="text-sm text-muted-foreground">hello@internbd.com</p>
              </div>
            </a>
            <a href="https://twitter.com/internbd" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-input bg-card hover:bg-secondary transition-colors">
              <svg className="w-6 h-6 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-foreground">Twitter</p>
                <p className="text-sm text-muted-foreground">@internbd</p>
              </div>
            </a>
            <a href="https://linkedin.com/company/internbd" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 rounded-lg border border-input bg-card hover:bg-secondary transition-colors">
              <svg className="w-6 h-6 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-foreground">LinkedIn</p>
                <p className="text-sm text-muted-foreground">InternBD</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}