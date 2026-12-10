import { ContactForm } from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[720px]">
          <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-4">Contact Us</h1>
          <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-400 mb-8 max-w-[720px]">
            Have questions, feedback, or partnership inquiries? We'd love to hear from you.
            Fill out the form below and we'll get back to you as soon as possible.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <ContactForm />
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-4">Other ways to reach us</h2>
            <a href="mailto:hello@internbd.com" className="block rounded-xl border border-border bg-card p-5 transition-colors duration-150 hover:border-slate-300 dark:hover:border-slate-700">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Email</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">hello@internbd.com</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
