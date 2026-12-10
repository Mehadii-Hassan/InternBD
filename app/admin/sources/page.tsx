export const dynamic = 'force-dynamic';

import {
  getScrapeSources,
  setScrapeSourceActive,
  setScrapeSourceTrusted,
} from "@/lib/actions/admin";

function formatRunTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isRedirectError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return false;
  }
  const digest = (error as { digest?: unknown }).digest;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_REDIRECT") || digest.startsWith("NEXT_NOT_FOUND"))
  );
}

export default async function SourcesPage() {
  let sources: Awaited<ReturnType<typeof getScrapeSources>> = [];
  let loadFailed = false;

  try {
    sources = await getScrapeSources();
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    loadFailed = true;
  }

  async function toggleActiveAction(formData: FormData) {
    "use server";
    const id = formData.get("id") as string | null;
    const value = formData.get("value") === "true";
    if (!id) {
      return;
    }
    await setScrapeSourceActive(id, value);
  }

  async function toggleTrustedAction(formData: FormData) {
    "use server";
    const id = formData.get("id") as string | null;
    const value = formData.get("value") === "true";
    if (!id) {
      return;
    }
    await setScrapeSourceTrusted(id, value);
  }

  const activeCount = sources.filter((source) => source.is_active).length;
  const trustedCount = sources.filter((source) => source.is_trusted).length;

  const stats = [
    { label: "Total sources", value: sources.length },
    { label: "Active", value: activeCount },
    { label: "Trusted", value: trustedCount },
  ];

  const buttonClass =
    "inline-flex h-9 max-md:h-11 items-center justify-center rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Scrape sources</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Active sources are scraped at 06:00 and 18:00 Bangladesh time. Trusted
          sources auto-approve verified posts.
        </p>
      </div>

      {loadFailed ? (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Scrape sources could not be loaded right now. Please try again later.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-card p-4"
              >
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-xl font-semibold text-foreground">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {sources.length === 0 ? (
            <div className="rounded-xl border border-border bg-card px-4 py-10 text-center">
              <p className="text-sm text-muted-foreground">No sources yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Source
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Trusted
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Last run
                    </th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map((source) => (
                    <tr
                      key={source.id}
                      className="border-t border-border transition-colors duration-150 hover:bg-secondary/50"
                    >
                      <td className="px-4 py-3 align-top">
                        <div className="min-w-[220px]">
                          <p className="font-semibold text-foreground">
                            {source.name}
                          </p>
                          {source.url ? (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-0.5 block max-w-[320px] truncate text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
                            >
                              {source.url}
                            </a>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span className="inline-flex h-6 items-center rounded-full border border-transparent bg-secondary px-2 text-xs font-medium text-foreground">
                          {source.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {source.is_trusted ? (
                          <span className="inline-flex h-6 items-center rounded-full border border-transparent bg-primary/10 px-2 text-xs font-medium text-primary">
                            Trusted
                          </span>
                        ) : (
                          <span className="inline-flex h-6 items-center rounded-full border border-border bg-transparent px-2 text-xs font-medium text-muted-foreground">
                            Standard
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {source.is_active ? (
                          <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                            <span className="h-2 w-2 rounded-full bg-primary" />
                            Active
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Paused
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {source.lastRun ? (
                          <div className="min-w-[180px]">
                            <p className="text-sm capitalize text-foreground">
                              {source.lastRun.status || "—"}
                            </p>
                            {source.lastRun.finished_at ? (
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {formatRunTime(source.lastRun.finished_at)}
                              </p>
                            ) : null}
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              found {source.lastRun.found} · inserted{" "}
                              {source.lastRun.inserted} · errors{" "}
                              {source.lastRun.errors}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Never
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <form action={toggleActiveAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={source.id}
                            />
                            <input
                              type="hidden"
                              name="value"
                              value={String(!source.is_active)}
                            />
                            <button type="submit" className={buttonClass}>
                              {source.is_active ? "Pause" : "Resume"}
                            </button>
                          </form>
                          <form action={toggleTrustedAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={source.id}
                            />
                            <input
                              type="hidden"
                              name="value"
                              value={String(!source.is_trusted)}
                            />
                            <button type="submit" className={buttonClass}>
                              {source.is_trusted ? "Untrust" : "Trust"}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            New sources are added in scraper/sources.json in the repo; they
            appear here after the next scrape run. Paused sources are skipped.
          </p>
        </>
      )}
    </div>
  );
}