import { PostForm } from "@/components/PostForm";

export default function PostPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[720px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <h1 className="text-[32px] font-semibold leading-tight text-foreground">Post an internship</h1>
        <p className="mt-3 max-w-[640px] text-base text-muted-foreground">
          Posting is free. We review every listing before it goes live, so students only see real opportunities.
        </p>
        <div className="mt-8">
          <PostForm />
        </div>
      </div>
    </div>
  );
}
