#!/usr/bin/env node
// Social auto-post script for new approved internships (Facebook, LinkedIn, Instagram)
// Run via: node scripts/social-post.mjs [--dry-run]
// Scheduled hourly via GitHub Actions (.github/workflows/social-post.yml)

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://internbd.com");

const FB_PAGE_ID = process.env.FB_PAGE_ID;
const FB_PAGE_ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const LINKEDIN_ACCESS_TOKEN = process.env.LINKEDIN_ACCESS_TOKEN;
const LINKEDIN_AUTHOR_URN = process.env.LINKEDIN_AUTHOR_URN;
const IG_USER_ID = process.env.IG_USER_ID;
const IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;

const dryRun = process.argv.includes("--dry-run");

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing required Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)");
  process.exit(1);
}

const channels = [];
if (FB_PAGE_ID && FB_PAGE_ACCESS_TOKEN) channels.push("Facebook");
if (LINKEDIN_ACCESS_TOKEN && LINKEDIN_AUTHOR_URN) channels.push("LinkedIn");
if (IG_USER_ID && IG_ACCESS_TOKEN) channels.push("Instagram");

if (channels.length === 0 && !dryRun) {
  console.log("No social channels configured (Facebook/LinkedIn/Instagram tokens missing), skipping");
  process.exit(0);
}
if (channels.length === 0) {
  console.log("No social channels configured (Facebook/LinkedIn/Instagram tokens missing), skipping external posts");
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const secretsToRedact = [
  FB_PAGE_ACCESS_TOKEN,
  LINKEDIN_ACCESS_TOKEN,
  IG_ACCESS_TOKEN,
  supabaseServiceKey,
].filter(Boolean);

function redact(text) {
  let out = String(text ?? "");
  for (const secret of secretsToRedact) {
    out = out.split(secret).join("***");
  }
  return out;
}

function snippet(text) {
  return redact(String(text ?? "")).slice(0, 300);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getRecentInternships() {
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("internships")
    .select("*")
    .eq("status", "approved")
    .eq("is_sample", false)
    .gte("created_at", twoHoursAgo)
    .order("created_at", { ascending: true })
    .limit(10);
  if (error) throw error;
  return data || [];
}

function buildCaption(internship) {
  const stipendPart =
    internship.is_paid === "Paid" && internship.stipend
      ? `Stipend: ${internship.stipend}`
      : internship.is_paid === "Paid"
        ? "Paid internship"
        : "Unpaid internship";
  const deadlinePart = internship.deadline ? ` · Apply by ${internship.deadline}` : "";
  const metaLine = [internship.location, internship.category, internship.work_mode].filter(Boolean).join(" · ");
  return `${internship.title} at ${internship.company_name}
${metaLine}
${stipendPart}${deadlinePart}

Apply here: ${SITE}/internship/${internship.id}

Find more internships in Bangladesh on InternBD
#InternshipBD #HiringNow #Bangladesh #StudentJobs #Internship`;
}

async function postJson(url, body, headers = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${response.status} ${snippet(text)}`.trim());
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

async function postToFacebook(caption, url) {
  await postJson(`https://graph.facebook.com/v21.0/${FB_PAGE_ID}/feed`, {
    message: caption,
    link: url,
    access_token: FB_PAGE_ACCESS_TOKEN,
  });
}

async function postToLinkedIn(internship, caption, url) {
  await postJson(
    "https://api.linkedin.com/v2/posts",
    {
      author: LINKEDIN_AUTHOR_URN,
      commentary: caption,
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED" },
      content: {
        article: {
          source: url,
          title: `${internship.title} at ${internship.company_name}`,
        },
      },
    },
    {
      Authorization: `Bearer ${LINKEDIN_ACCESS_TOKEN}`,
      "X-Restli-Protocol-Version": "2.0.0",
    },
  );
}

async function postToInstagram(internship, caption) {
  const created = await postJson(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media`, {
    image_url: `${SITE}/internship/${internship.id}/opengraph-image`,
    caption,
    access_token: IG_ACCESS_TOKEN,
  });
  const creationId = created && created.id;
  if (!creationId) {
    throw new Error("Instagram media creation returned no creation id");
  }
  await postJson(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`, {
    creation_id: creationId,
    access_token: IG_ACCESS_TOKEN,
  });
}

async function main() {
  let internships;
  try {
    internships = await getRecentInternships();
  } catch (err) {
    console.error(`Failed to query internships: ${snippet(err && err.message ? err.message : err)}`);
    process.exit(1);
  }

  if (!internships || internships.length === 0) {
    console.log("No new internships to post");
    return;
  }

  if (dryRun) {
    console.log(`[dry-run] ${internships.length} internship(s) found in the last 2 hours`);
    console.log(
      `[dry-run] Configured channels: ${channels.length > 0 ? channels.join(", ") : "(none — would-post captions below)"}`,
    );
    for (const internship of internships) {
      const caption = buildCaption(internship);
      const label = `${internship.title} at ${internship.company_name} (${SITE}/internship/${internship.id})`;
      if (channels.length === 0) {
        console.log(`[dry-run] Would post to (no channel configured): ${label}`);
      } else {
        for (const channel of channels) {
          console.log(`[dry-run] Would post to ${channel}: ${label}`);
        }
      }
      console.log(caption);
      console.log("---");
    }
    console.log(`[dry-run] Would post ${internships.length} internship(s); no external calls made`);
    return;
  }

  let attempted = 0;
  let succeeded = 0;

  for (const internship of internships) {
    const caption = buildCaption(internship);
    const url = `${SITE}/internship/${internship.id}`;

    if (FB_PAGE_ID && FB_PAGE_ACCESS_TOKEN) {
      attempted += 1;
      try {
        await postToFacebook(caption, url);
        succeeded += 1;
        console.log(`Posted to Facebook: ${internship.title} at ${internship.company_name}`);
      } catch (err) {
        console.error(`Facebook post failed (${snippet(err && err.message ? err.message : err)})`);
      }
    }

    if (LINKEDIN_ACCESS_TOKEN && LINKEDIN_AUTHOR_URN) {
      attempted += 1;
      try {
        await postToLinkedIn(internship, caption, url);
        succeeded += 1;
        console.log(`Posted to LinkedIn: ${internship.title} at ${internship.company_name}`);
      } catch (err) {
        console.error(`LinkedIn post failed (${snippet(err && err.message ? err.message : err)})`);
      }
    }

    if (IG_USER_ID && IG_ACCESS_TOKEN) {
      attempted += 1;
      try {
        await postToInstagram(internship, caption);
        succeeded += 1;
        console.log(`Posted to Instagram: ${internship.title} at ${internship.company_name}`);
      } catch (err) {
        console.error(`Instagram post failed (${snippet(err && err.message ? err.message : err)})`);
      }
    }

    await sleep(1000);
  }

  if (attempted > 0 && succeeded === 0) {
    console.error("All configured social channel posts failed");
    process.exit(1);
  }

  console.log(`Social posting completed: ${succeeded}/${attempted} post(s) succeeded`);
}

main().catch((err) => {
  console.error(`Social posting failed: ${snippet(err && err.message ? err.message : err)}`);
  process.exit(1);
});
