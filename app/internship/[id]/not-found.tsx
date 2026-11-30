import Link from "next/link";
import { Briefcase } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Internship not found</h2>
        <p className="text-muted-foreground mb-6">Sorry, this internship doesn't exist or has been removed.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => window.history.back()} className="px-4 py-2 border border-input bg-background text-foreground rounded-md hover:bg-secondary transition-colors">
            Go back
          </button>
          <Link href="/internships" className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
            <Briefcase className="w-4 h-4 mr-2" /> Browse all internships
          </Link>
        </div>
      </div>
    </div>
  );
}