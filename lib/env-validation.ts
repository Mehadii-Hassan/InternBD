const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "ADMIN_PASSWORD",
] as const;

const optionalEnvVars = [
  "SHOW_SAMPLE_DATA",
  "RESEND_API_KEY",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHANNEL_ID",
  "BKASH_NUMBER",
  "NAGAD_NUMBER",
  "SPONSOR_BANNER_URL",
  "SPONSOR_BANNER_IMAGE",
] as const;

export function validateEnv(): { valid: boolean; missing: string[]; warnings: string[] } {
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  for (const envVar of optionalEnvVars) {
    if (!process.env[envVar]) {
      warnings.push(`${envVar} not set (optional)`);
    }
  }

  // Validate Supabase URL format
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("https://")) {
    warnings.push("NEXT_PUBLIC_SUPABASE_URL should start with https://");
  }

  // Validate Admin password strength
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 12) {
    warnings.push("ADMIN_PASSWORD should be at least 12 characters");
  }

  return {
    valid: missing.length === 0,
    missing,
    warnings,
  };
}

export function getEnvConfig() {
  const validation = validateEnv();
  
  if (!validation.valid) {
    const error = new Error(`Missing required environment variables: ${validation.missing.join(", ")}`);
    console.error("Environment validation failed:", error.message);
    throw error;
  }

  if (validation.warnings.length > 0) {
    console.warn("Environment warnings:", validation.warnings.join("; "));
  }

  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    adminPassword: process.env.ADMIN_PASSWORD!,
    showSampleData: process.env.SHOW_SAMPLE_DATA === "true",
    resendApiKey: process.env.RESEND_API_KEY,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChannelId: process.env.TELEGRAM_CHANNEL_ID,
    bkashNumber: process.env.BKASH_NUMBER,
    nagadNumber: process.env.NAGAD_NUMBER,
    sponsorBannerUrl: process.env.SPONSOR_BANNER_URL,
    sponsorBannerImage: process.env.SPONSOR_BANNER_IMAGE,
  };
}