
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
          </div>
        </div>
      </div>
    </div>
  );
}