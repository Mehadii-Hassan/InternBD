#!/usr/bin/env node
// Daily digest script for job alerts
// Run via: node scripts/daily-digest.mjs
// Scheduled via GitHub Actions or cron

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const resendApiKey = process.env.RESEND_API_KEY!;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://internbd.com";

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function sendEmail({ to, subject, html }) {
  if (!resendApiKey) {
    console.log("RESEND_API_KEY not set, skipping email send");
    return { skipped: true };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "InternBD <alerts@internbd.com>",
      to,
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend error: ${error}`);
  }

  return response.json();
}

async function getNewInternships(since: Date, categories?: string[], locations?: string[]) {
  let query = supabase
    .from("internships")
    .select("*")
    .eq("status", "approved")
    .eq("is_sample", false)
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(20);

  if (categories && categories.length > 0) {
    query = query.in("category", categories);
  }
  if (locations && locations.length > 0) {
    query = query.in("location", locations);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

async function sendDailyDigests() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Get all confirmed subscribers
  const { data: subscribers, error } = await supabase
    .from("subscribers")
    .select("*")
    .eq("confirmed", true);

  if (error) throw error;

  if (!subscribers || subscribers.length === 0) {
    console.log("No confirmed subscribers");
    return;
  }

  console.log(`Sending daily digest to ${subscribers.length} subscribers`);

  for (const subscriber of subscribers) {
    try {
      const internships = await getNewInternships(
        since,
        subscriber.categories,
        subscriber.locations
      );

      if (internships.length === 0) {
        console.log(`No new internships for ${subscriber.email}`);
        continue;
      }

      const internshipList = internships
        .map(
          (i) =>
            `<li style="margin-bottom: 16px;">
              <a href="${siteUrl}/internship/${i.id}" style="color: #1e3a8a; text-decoration: none; font-weight: 600;">${i.title}</a>
              <div style="color: #6b7280; font-size: 14px; margin-top: 4px;">
                ${i.company_name} • ${i.location} • ${i.category} • ${i.is_paid === "Paid" ? i.stipend || "Paid" : "Unpaid"}
              </div>
            </li>`
        )
        .join("");

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: system-ui, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px 20px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">InternBD</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0;">Your Daily Internship Digest</p>
          </div>
          <div style="background: white; padding: 30px 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; margin-bottom: 20px;">Hi there,</p>
            <p style="font-size: 16px; margin-bottom: 20px;">Here are ${internships.length} new internship${internships.length !== 1 ? "s" : ""} matching your preferences:</p>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${internshipList}
            </ul>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
            <p style="font-size: 14px; color: #6b7280; text-align: center;">
              <a href="${siteUrl}/unsubscribe?token=${subscriber.unsubscribe_token}" style="color: #6b7280;">Unsubscribe</a> | 
              <a href="${siteUrl}" style="color: #1e3a8a;">View all internships</a>
            </p>
          </div>
        </body>
        </html>
      `;

      await sendEmail({
        to: subscriber.email,
        subject: `🎯 ${internships.length} new internship${internships.length !== 1 ? "s" : ""} for you - ${new Date().toLocaleDateString()}`,
        html,
      });

      console.log(`Sent digest to ${subscriber.email} (${internships.length} internships)`);
    } catch (err) {
      console.error(`Failed to send digest to ${subscriber.email}:`, err);
    }
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  sendDailyDigests()
    .then(() => {
      console.log("Daily digest completed");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Daily digest failed:", err);
      process.exit(1);
    });
}