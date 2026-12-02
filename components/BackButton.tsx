"use client";

export default function BackButton() {
  return (
    <button
      onClick={() => window.history.back()}
      className="px-4 py-2 border border-input bg-background text-foreground rounded-md hover:bg-secondary transition-colors"
    >
      Go back
    </button>
  );
}
