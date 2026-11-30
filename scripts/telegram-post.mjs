#!/usr/bin/env node
// Telegram auto-post script for new approved internships
// Run via: node scripts/telegram-post.mjs
// Scheduled via GitHub Actions or cron

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN!;
const telegramChannelId = process.env.TELEGRAM_CHANNEL_ID!;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://internbd.com";

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

if (!telegramBotToken || !telegramChannelId) {
  console.log("TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID not set, skipping");
  process.exit(0);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function sendTelegramMessage(text: string) {
  const url = `https://api.telegram.org/bot${telegramBotToken}/sendMessage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: telegramChannelId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: false,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Telegram error: ${error}`);
  }

  return response.json();
}

async function getRecentInternships() {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("internships")
    .select("*")
    .eq("status", "approved")
    .eq("is_sample", false)
    .gte("created_at", oneHourAgo)
    .order("created_at", { ascending: true })
    .limit(5);

  if (error) throw error;
  return data || [];
}

async function postToTelegram() {
  const internships = await getRecentInternships();

  if (!internships || internships.length === 0) {
    console.log("No new internships to post");
    return;
  }

  console.log(`Posting ${internships.length} new internships to Telegram`);

  for (const internship of internships) {
    try {
      const message = `
<b>${internship.title}</b>
${internship.company_name} • ${internship.location}
${internship.category} • ${internship.work_mode}
${internship.is_paid === "Paid" ? `💰 ${internship.stipend || "Paid"}` : "💼 Unpaid"}

📅 Apply by: ${new Date(internship.deadline).toLocaleDateString()}

🔗 <a href="${siteUrl}/internship/${internship.id}">View Details & Apply</a>
      `.trim();

      await sendTelegramMessage(text);
      console.log(`Posted: ${internship.title} at ${internship.company_name}`);

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (err) {
      console.error(`Failed to post ${internship.title}:`, err);
    }
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  postToTelegram()
    .then(() => {
      console.log("Telegram posting completed");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Telegram posting failed:", err);
      process.exit(1);
    });
}