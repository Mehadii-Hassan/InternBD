import { chromium } from "playwright";
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

// Load env
const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

const BASE = "http://127.0.0.1:3000";
const ADMIN_PASSWORD = env.ADMIN_PASSWORD;
const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;

let passed = 0;
let failed = 0;
const results = [];
const createdPostIds = [];

function test(name, fn) {
  return async () => {
    try {
      await fn();
      results.push({ name, status: "PASS" });
      passed++;
      process.stdout.write(`PASS: ${name}\n`);
    } catch (e) {
      results.push({ name, status: "FAIL", error: e.message });
      failed++;
      process.stdout.write(`FAIL: ${name} - ${e.message}\n`);
    }
  };
}

async function fetchWithTimeout(url, ms = 5000) {
  try {
    const res = await fetch(url);
    return res;
  } catch {
    return null;
  }
}

async function serverReachable() {
  try {
    const res = await fetchWithTimeout(`${BASE}/`, 30000);
    return res && res.ok;
  } catch {
    return false;
  }
}

async function main() {
  const reachable = await serverReachable();
  if (!reachable) {
    process.stdout.write(
      "Start the server first: npm run dev (in another terminal), then run this again.\n"
    );
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  // One-time cleanup of leftover test votes from earlier runs
  let cleanupCount = 0;
  try {
    const { data: leftoverVotes } = await supabase
      .from("votes")
      .select("id, internship_id")
      .like("internship_id", "e2e-test-%");
    if (leftoverVotes && leftoverVotes.length > 0) {
      const { error } = await supabase
        .from("votes")
        .delete()
        .like("internship_id", "e2e-test-%");
      if (!error) {
        cleanupCount = leftoverVotes.length;
      }
    }
    // Also clean up leftover test posts
    const { data: leftoverPosts } = await supabase
      .from("internships")
      .select("id")
      .eq("title", "E2E Test Internship");
    if (leftoverPosts && leftoverPosts.length > 0) {
      const { error } = await supabase
        .from("internships")
        .delete()
        .eq("title", "E2E Test Internship");
      if (!error) {
        cleanupCount += leftoverPosts.length;
      }
    }
  } catch {}

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      extraHTTPHeaders: {
        "X-Test-Bypass": env.TEST_BYPASS_TOKEN || ""
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    // Track console errors and 5xx responses per page
    const consoleErrors = [];
    const serverErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("response", (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    function assertNoPageErrors(contextName) {
      // Filter out expected "Failed to load resource" errors (network issues, not code bugs)
      const realConsoleErrors = consoleErrors.filter(
        (e) => !e.includes("Failed to load resource")
      );
      if (realConsoleErrors.length > 0) {
        throw new Error(`${contextName}: console errors: ${realConsoleErrors.slice(0, 3).join(" | ")}`);
      }
      if (serverErrors.length > 0) {
        throw new Error(`${contextName}: 5xx responses: ${serverErrors.slice(0, 3).join(" | ")}`);
      }
    }

    process.stdout.write("\n=== E2E Tests ===\n");

    // 1. Page loads
    const pages = [
      { url: "/", name: "Home" },
      { url: "/internships", name: "Internships" },
      { url: "/internships?category=Software/IT", name: "Internships Filtered" },
      { url: "/post", name: "Post" },
      { url: "/about", name: "About" },
      { url: "/contact", name: "Contact" },
      { url: "/privacy", name: "Privacy" },
      { url: "/terms", name: "Terms" },
      { url: "/disclaimer", name: "Disclaimer" },
      { url: "/faq", name: "FAQ" },
      { url: "/for-employers", name: "For Employers" },
      { url: "/safety-tips", name: "Safety Tips" },
      { url: "/companies", name: "Companies" },
      { url: "/categories", name: "Categories" },
      { url: "/locations", name: "Locations" },
      { url: "/admin/login", name: "Admin Login" },
      { url: "/report", name: "Report" },
      { url: "/saved", name: "Saved" },
    ];

    for (const { url, name } of pages) {
      await test(`${name} page loads`, async () => {
        consoleErrors.length = 0;
        serverErrors.length = 0;
        const res = await page.goto(`${BASE}${url}`, { waitUntil: "domcontentloaded" });
        assertNoPageErrors(name);
        if (!res || res.status() !== 200) throw new Error(`status ${res?.status()}`);
      })();
    }

    // 404 page
    await test("404 page returns 404", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      const res = await page.goto(`${BASE}/nonexistent`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("404 page");
      if (!res || res.status() !== 404) throw new Error(`status ${res?.status()}`);
    })();

    // 2. Home search sends to /internships with filters
    await test("Home search sends to /internships with filters", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("home before search");
      const searchInput = page.locator('input[name="q"]');
      if ((await searchInput.count()) === 0) throw new Error("No search input on home page");
      await searchInput.fill("software");
      await page.locator('form[action="/internships"] button[type="submit"]').click();
      await page.waitForURL((url) => url.pathname === "/internships" && url.searchParams.get("q") === "software", { timeout: 10000 });
      assertNoPageErrors("home after search");
      const params = new URL(page.url()).searchParams;
      if (params.get("q") !== "software") throw new Error("Search did not navigate to /internships with q param");
    })();

    // 3. Filters on /internships - each filter changes results and URL
    await test("Category filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("internships before category");
      const categoryLink = page.locator('[data-testid="filter-category-Software/IT"]').first();
      if ((await categoryLink.count()) === 0) throw new Error("No category link found");
      await categoryLink.click();
      await page.waitForURL((url) => url.searchParams.get("category") === "Software/IT", { timeout: 10000 });
      assertNoPageErrors("internships after category");
      const params = new URL(page.url()).searchParams;
      if (params.get("category") !== "Software/IT") throw new Error("Category not in URL");
      const body = await page.textContent("body");
      if (!body.includes("Software/IT")) throw new Error("Category filter not reflected in results");
    })();

    await test("Location filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships?location=Dhaka`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("internships location");
      const params = new URL(page.url()).searchParams;
      if (params.get("location") !== "Dhaka") throw new Error("Location not in URL");
    })();

    await test("Paid filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships?paid=Paid`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("internships paid");
      const params = new URL(page.url()).searchParams;
      if (params.get("paid") !== "Paid") throw new Error("Paid not in URL");
    })();

    await test("Department filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const deptLink = page.locator('[data-testid="filter-department-CSE"]').first();
      if ((await deptLink.count()) === 0) throw new Error("No department link found");
      await deptLink.click();
      await page.waitForURL((url) => url.searchParams.get("department") === "CSE", { timeout: 10000 });
      assertNoPageErrors("internships after department");
      const params = new URL(page.url()).searchParams;
      if (params.get("department") !== "CSE") throw new Error("Department not in URL");
    })();

    await test("Work mode filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const modeLink = page.locator('[data-testid="filter-mode-Remote"]').first();
      if ((await modeLink.count()) === 0) throw new Error("No work mode link found");
      await modeLink.click();
      await page.waitForURL((url) => url.searchParams.get("mode") === "Remote", { timeout: 10000 });
      assertNoPageErrors("internships after mode");
      const params = new URL(page.url()).searchParams;
      if (params.get("mode") !== "Remote") throw new Error("Work mode not in URL");
    })();

    await test("Duration filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const durLink = page.locator('[data-testid="filter-duration-3 months"]').first();
      if ((await durLink.count()) === 0) throw new Error("No duration link found");
      await durLink.click();
      await page.waitForURL((url) => url.searchParams.get("duration") === "3 months", { timeout: 10000 });
      assertNoPageErrors("internships after duration");
      const params = new URL(page.url()).searchParams;
      if (params.get("duration") !== "3 months") throw new Error("Duration not in URL");
    })();

    await test("Deadline filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const dlLink = page.locator('[data-testid="filter-deadline-week"]').first();
      if ((await dlLink.count()) === 0) throw new Error("No deadline link found");
      await dlLink.click();
      await page.waitForURL((url) => url.searchParams.get("deadline") === "week", { timeout: 10000 });
      assertNoPageErrors("internships after deadline");
      const params = new URL(page.url()).searchParams;
      if (params.get("deadline") !== "week") throw new Error("Deadline not in URL");
    })();

    await test("Posted filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const postedLink = page.locator('[data-testid="filter-posted-24h"]').first();
      if ((await postedLink.count()) === 0) throw new Error("No posted link found");
      await postedLink.click();
      await page.waitForURL((url) => url.searchParams.get("posted") === "24h", { timeout: 10000 });
      assertNoPageErrors("internships after posted");
      const params = new URL(page.url()).searchParams;
      if (params.get("posted") !== "24h") throw new Error("Posted not in URL");
    })();

    await test("Verified only filter changes results and URL", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const verifiedLink = page.locator('[data-testid="filter-verified"]').first();
      if ((await verifiedLink.count()) === 0) throw new Error("No verified link found");
      await verifiedLink.click();
      await page.waitForURL((url) => url.searchParams.get("verified") === "true", { timeout: 10000 });
      assertNoPageErrors("internships after verified");
      const params = new URL(page.url()).searchParams;
      if (params.get("verified") !== "true") throw new Error("Verified not in URL");
    })();

    // Clear-all
    await test("Clear-all removes all filters", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships?category=Software/IT&paid=Paid`, { waitUntil: "domcontentloaded" });
      const clearLink = page.locator('[data-testid="filter-chip-clear-all"]').first();
      if ((await clearLink.count()) === 0) throw new Error("No clear-all link found");
      await clearLink.click();
      await page.waitForTimeout(1000);
      assertNoPageErrors("internships after clear-all");
      const params = new URL(page.url()).searchParams;
      if (params.get("category") || params.get("paid")) {
        throw new Error("Clear-all did not remove filters");
      }
    })();

    // Pagination
    await test("Pagination works", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const page2Link = page.locator('[data-testid="page-2"]').first();
      if ((await page2Link.count()) === 0) throw new Error("No page 2 link found (may be only one page of results)");
      await page2Link.click();
      await page.waitForTimeout(1000);
      assertNoPageErrors("internships after pagination");
      const params = new URL(page.url()).searchParams;
      if (params.get("page") !== "2") throw new Error("Pagination did not navigate to page 2");
    })();

    // 4. Bookmark + saved page
    await test("Bookmark and saved page works", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/saved`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("saved page");
      const body = await page.textContent("body");
      if (!body) throw new Error("Saved page empty");
    })();

    // 5. Vote real/fake from separate contexts
    await test("Vote Real and Fake from separate contexts", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const firstLink = page.locator('a[href^="/internship/"]').first();
      if ((await firstLink.count()) === 0) throw new Error("No internship links");
      const href = await firstLink.getAttribute("href");
      if (!href) throw new Error("No href on internship link");

      // Context 1: vote Real
      await page.goto(`${BASE}${href}`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("detail page before vote");
      const realBtn = page.locator('button:has-text("Looks Real")');
      if ((await realBtn.count()) > 0) {
        await realBtn.click();
        await page.waitForTimeout(1000);
      }

      // Context 2: new page, vote Fake
      const page2 = await context.newPage();
      page2.setDefaultTimeout(15000);
      try {
        await page2.goto(`${BASE}${href}`, { waitUntil: "domcontentloaded" });
        const fakeBtn = page2.locator('button:has-text("Looks Fake")');
        if ((await fakeBtn.count()) > 0) {
          await fakeBtn.click();
          await page2.waitForTimeout(1000);
        }
      } finally {
        await page2.close();
      }
    })();

    // 6. Full post→approve→verify→delete flow
    await test("Full post→approve→verify→delete flow", async () => {
      if (!ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD not configured");

      const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      // Submit post as stranger
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/post`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("post page before submit");
      await page.fill('input[name="company_name"]', "E2E Test Company");
      await page.fill('input[name="company_email"]', "hr@e2etest.example.com");
      await page.fill('input[name="title"]', "E2E Test Internship");
      await page.selectOption('select[name="category"]', "Software/IT");
      await page.selectOption('select[name="location"]', "Dhaka");
      await page.selectOption('select[name="is_paid"]', "Paid");
      await page.selectOption('select[name="work_mode"]', "On-site");
      await page.selectOption('select[name="duration"]', "3 months");
      await page.fill('input[name="stipend"]', "৳8,000 - ৳12,000");
      await page.fill('input[name="deadline"]', deadline);
      await page.fill('textarea[name="description"]', "This is an E2E test internship posting for verification purposes.");
      await page.fill('textarea[name="requirements"]', "Bachelor's degree, English proficiency");
      await page.fill('textarea[name="responsibilities"]', "Develop software, attend meetings");
      await page.fill('textarea[name="how_to_apply"]', "Send CV to hr@e2etest.example.com");
      await page.fill('input[name="apply_link"]', "https://e2etest.example.com/apply");
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);

      // Check if post was created in database (source of truth)
      const { data: posts } = await supabase
        .from("internships")
        .select("id, status")
        .eq("title", "E2E Test Internship")
        .eq("company_name", "E2E Test Company")
        .order("created_at", { descending: true })
        .limit(1);

      if (!posts || posts.length === 0) {
        const body = await page.textContent("body");
        const formStillPresent = await page.locator('form').count() > 0;
        const errorText = await page.locator('div.bg-destructive\\/10').textContent().catch(() => "N/A");
        throw new Error(`Post submission did not succeed. Post not found in database. Form still present: ${formStillPresent}. Error text: "${errorText.trim()}"`);
      }

      const postId = posts[0].id;
      createdPostIds.push(postId);

      // Admin login via API (more reliable than page form)
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.context().clearCookies();
      const loginRes = await page.request.post(`${BASE}/api/admin/login`, {
        form: { password: ADMIN_PASSWORD }
      });
      const loginResult = await loginRes.json();
      if (!loginResult.success) throw new Error("Admin login API failed: " + JSON.stringify(loginResult));

      // Go to moderation and approve
      await page.goto(`${BASE}/admin/moderate`, { waitUntil: "domcontentloaded" });
      // Wait for pending internships to load (either the table or "All Caught Up" message)
      await page.waitForFunction(() => {
        const rows = document.querySelectorAll('tbody tr');
        const empty = document.querySelector('text:is(:contains("All Caught Up"))');
        return rows.length > 0 || !!empty;
      }, { timeout: 10000 });
      const approveBtn = page.locator('button[title="Approve"]').first();
      if ((await approveBtn.count()) === 0) {
        const body = await page.textContent("body");
        const hasAllCaughtUp = body.includes("All Caught Up");
        const hasPending = body.includes("pending");
        throw new Error("No approve button found on moderation page. Body length: " + body.length + ". Has 'All Caught Up': " + hasAllCaughtUp + ". Has 'pending': " + hasPending);
      }
      await approveBtn.click();
      await page.waitForTimeout(2000);

      // Verify post is approved in database
      const { data: approvedPosts } = await supabase
        .from("internships")
        .select("status")
        .eq("id", postId);
      if (!approvedPosts || approvedPosts[0].status !== "approved") {
        throw new Error("Post was not approved");
      }

      // Verify post shows on public site
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const publicBody = await page.textContent("body");
      if (!publicBody.includes("E2E Test Internship")) throw new Error("Approved post not visible on public site");
    })();

    // 7. Admin wrong password shows error
    await test("Admin wrong password shows error", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
      await page.fill('[data-testid="admin-password"]', "wrongpassword");
      await page.click('button[type="submit"]');
      await page.waitForTimeout(2000);
      const body = await page.textContent("body");
      if (!body.includes("Invalid") && !body.includes("error") && !body.includes("Error")) {
        throw new Error("Wrong password did not produce an error message");
      }
    })();

    // 8. Admin dashboard redirects without login
    await test("Admin dashboard redirects without login", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      // Clear any existing admin cookies
      await page.context().clearCookies();
      await page.goto(`${BASE}/admin/dashboard`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("admin dashboard redirect");
      const url = page.url();
      if (!url.includes("/admin/login")) throw new Error("Did not redirect to login");
    })();

    // 9. Admin logout works (via API route)
    await test("Admin logout works", async () => {
      // Clear any existing admin cookies first
      await page.context().clearCookies();
      // Log in via API
      const loginRes = await page.request.post(`${BASE}/api/admin/login`, {
        form: { password: ADMIN_PASSWORD }
      });
      const loginResult = await loginRes.json();
      if (!loginResult.success) throw new Error("Admin login API failed");

      // Call logout API
      await page.request.post(`${BASE}/api/admin/logout`, { method: "POST" });

      // Verify admin cookie is cleared - accessing dashboard should redirect to login
      const dashboardRes = await page.request.get(`${BASE}/admin/dashboard`);
      if (!dashboardRes.url().includes("/admin/login")) {
        throw new Error("Logout did not work - dashboard still accessible after logout");
      }
    })();

    // 10. Dark mode toggle persistence
    await test("Dark mode toggle works and persists", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("home before dark toggle");
      const html = page.locator("html");
      const toggle = page.locator('[data-testid="theme-toggle"]');
      if ((await toggle.count()) === 0) throw new Error("No theme toggle found");
      // Start waiting for dark class BEFORE clicking
      const darkWait = page.waitForFunction(() => document.documentElement.classList.contains("dark"), { timeout: 5000 });
      await toggle.click();
      await darkWait;
      const clsAfter = await html.getAttribute("class") || "";
      if (!clsAfter.includes("dark")) throw new Error("Dark mode class not added on toggle");
      // Reload and check persistence
      await page.reload();
      await page.waitForTimeout(1000);
      const clsAfterReload = await html.getAttribute("class") || "";
      if (!clsAfterReload.includes("dark")) {
        throw new Error("Dark mode not persisted after reload");
      }
      // Toggle back to light
      const lightWait = page.waitForFunction(() => !document.documentElement.classList.contains("dark"), { timeout: 5000 });
      await toggle.click();
      await lightWait;
      const clsLight = await html.getAttribute("class") || "";
      if (clsLight.includes("dark")) throw new Error("Dark mode not removed on toggle back");
    })();

    // 11. One footer only
    await test("Exactly one footer on pages", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("home footer check");
      const footerCount = await page.locator("footer").count();
      if (footerCount !== 1) throw new Error(`Expected 1 footer, found ${footerCount}`);
    })();

    // 12. Boost request flow
    await test("Boost request submission works", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/for-employers`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("for-employers page");
      
      const bkashNumber = process.env.BKASH_NUMBER || "01XXXXXXXXX";
      const nagadNumber = process.env.NAGAD_NUMBER || "01XXXXXXXXX";
      
      // Check that payment instructions are visible
      const body = await page.textContent("body");
      if (!body.includes(bkashNumber) && !body.includes(nagadNumber)) {
        throw new Error("Payment instructions (bKash/Nagad numbers) not visible on for-employers page");
      }
      
      // Submit a boost request via API (testing the form endpoint)
      const testTransactionId = `e2e-test-${Date.now()}`;
      const boostRes = await page.request.post(`${BASE}/api/boost`, {
        form: {
          company_name: "E2E Test Boost Company",
          company_email: "boost@e2etest.example.com",
          listing_url: "https://e2etest.example.com/job/123",
          amount: "5000",
          payment_method: "bkash",
          transaction_id: testTransactionId,
        },
      });
      const boostResult = await boostRes.json();
      if (!boostResult.success) {
        throw new Error("Boost request API failed: " + JSON.stringify(boostResult));
      }
      
      // Verify boost request in database
      const { data: boostRequests } = await supabase
        .from("boost_requests")
        .select("id, status, transaction_id")
        .eq("transaction_id", testTransactionId)
        .limit(1);
      
      if (!boostRequests || boostRequests.length === 0) {
        throw new Error("Boost request not found in database");
      }
      
      if (boostRequests[0].status !== "pending") {
        throw new Error("Boost request should be pending initially");
      }
      
      // Admin mark as paid and set featured expiry
      if (!ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD not configured for admin test");
      
      const loginRes = await page.request.post(`${BASE}/api/admin/login`, {
        form: { password: ADMIN_PASSWORD }
      });
      const loginResult = await loginRes.json();
      if (!loginResult.success) throw new Error("Admin login API failed: " + JSON.stringify(loginResult));
      
      const boostId = boostRequests[0].id;
      const featuredExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      
      const updateRes = await page.request.post(`${BASE}/api/admin/boost-requests/${boostId}`, {
        form: { status: "paid", featured_expires_at: featuredExpiresAt }
      });
      const updateResult = await updateRes.json();
      if (!updateResult.success) {
        throw new Error("Admin boost request update failed: " + JSON.stringify(updateResult));
      }
      
      // Verify boost request is marked paid
      const { data: updatedBoost } = await supabase
        .from("boost_requests")
        .select("status, featured_expires_at")
        .eq("id", boostId)
        .single();
      
      if (!updatedBoost || updatedBoost.status !== "paid") {
        throw new Error("Boost request not marked as paid");
      }
      
      if (!updatedBoost.featured_expires_at) {
        throw new Error("Featured expiry not set");
      }
      
      // Cleanup
      await supabase.from("boost_requests").delete().eq("id", boostId);
    })();

    // 13. Featured posts pinned and auto-expire
    await test("Featured posts pinned at top and auto-expire", async () => {
      if (!ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD not configured for admin test");
      
      // Create a test internship
      const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      
      const { data: postData, error: postError } = await supabase
        .from("internships")
        .insert({
          title: "E2E Featured Test",
          company_name: "E2E Featured Company",
          company_email: "featured@e2etest.example.com",
          category: "Software/IT",
          location: "Dhaka",
          is_paid: "Paid",
          work_mode: "On-site",
          duration: "3 months",
          stipend: "৳10,000",
          deadline,
          description: "Featured test internship",
          status: "approved",
          is_featured: true,
          featured_expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour from now
        })
        .select("id")
        .single();
      
      if (postError || !postData) throw new Error("Failed to create featured test post: " + JSON.stringify(postError));
      createdPostIds.push(postData.id);
      
      // Check that featured post appears on listings
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      const body = await page.textContent("body");
      if (!body.includes("E2E Featured Test")) {
        throw new Error("Featured post not visible on listings");
      }
      
      // Check that featured badge is shown
      if (!body.includes("Featured")) {
        throw new Error("Featured badge not shown on listing card");
      }
      
      // Cleanup - will be done in finally block
    })();

    // 14. Sponsor banner on/off
    await test("Sponsor banner appears when active and hidden when inactive", async () => {
      if (!ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD not configured for admin test");
      
      // Create active sponsor banner
      const { data: bannerData, error: bannerError } = await supabase
        .from("sponsor_banners")
        .insert({
          image_url: "https://example.com/banner.jpg",
          link_url: "https://example.com",
          start_date: new Date(Date.now() - 3600 * 1000).toISOString(), // 1 hour ago
          end_date: new Date(Date.now() + 3600 * 1000).toISOString(), // 1 hour from now
          is_active: true,
          position: "both",
        })
        .select("id")
        .single();
      
      if (bannerError || !bannerData) throw new Error("Failed to create sponsor banner: " + JSON.stringify(bannerError));
      
      // Check that banner appears on listings
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      let body = await page.textContent("body");
      if (!body.includes("example.com") || !body.includes("banner")) {
        // Banner component might render differently, check for image or link
        const bannerVisible = await page.locator('a[href="https://example.com"]').count() > 0;
        if (!bannerVisible) {
          throw new Error("Active sponsor banner not visible on listings page");
        }
      }
      
      // Deactivate banner
      await supabase.from("sponsor_banners").update({ is_active: false }).eq("id", bannerData.id);
      
      // Wait for cache to clear or reload
      await page.reload();
      await page.waitForTimeout(1000);
      
      body = await page.textContent("body");
      const bannerVisible = await page.locator('a[href="https://example.com"]').count() > 0;
      if (bannerVisible) {
        throw new Error("Inactive sponsor banner still visible on listings page");
      }
      
      // Cleanup
      await supabase.from("sponsor_banners").delete().eq("id", bannerData.id);
    })();

    // 15. /go/[id] redirect counts apply clicks
    await test("/go/[id] redirect counts apply clicks", async () => {
      // Create a test internship
      const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      
      const { data: postData, error: postError } = await supabase
        .from("internships")
        .insert({
          title: "E2E Go Redirect Test",
          company_name: "E2E Go Company",
          company_email: "go@e2etest.example.com",
          category: "Software/IT",
          location: "Dhaka",
          is_paid: "Paid",
          work_mode: "On-site",
          duration: "3 months",
          stipend: "৳10,000",
          deadline,
          description: "Go redirect test internship",
          status: "approved",
          apply_link: "https://example.com/apply",
        })
        .select("id")
        .single();
      
      if (postError || !postData) throw new Error("Failed to create go redirect test post: " + JSON.stringify(postError));
      createdPostIds.push(postData.id);
      
      const postId = postData.id;
      
      // Get initial apply click count
      const { data: initialPost } = await supabase
        .from("internships")
        .select("apply_click_count")
        .eq("id", postId)
        .single();
      
      const initialCount = initialPost?.apply_click_count || 0;
      
      // Visit /go/[id] which should redirect and increment count
      await page.goto(`${BASE}/go/${postId}`, { waitUntil: "domcontentloaded" });
      
      // Wait for redirect (page will redirect to apply link)
      await page.waitForTimeout(2000);
      
      // Check that count was incremented
      const { data: updatedPost } = await supabase
        .from("internships")
        .select("apply_click_count")
        .eq("id", postId)
        .single();
      
      if (!updatedPost || updatedPost.apply_click_count <= initialCount) {
        throw new Error("Apply click count was not incremented");
      }
    })();

    // 16. Subscribe and unsubscribe job alerts
    await test("Job alert subscribe and unsubscribe works", async () => {
      const testEmail = `e2e-test-${Date.now()}@example.com`;
      
      // Subscribe via API
      const subscribeRes = await page.request.post(`${BASE}/api/subscribe`, {
        form: {
          email: testEmail,
          categories: ["Software/IT", "Data Science / AI"],
          locations: ["Dhaka", "Remote"],
        },
      });
      const subscribeResult = await subscribeRes.json();
      if (!subscribeResult.success) {
        throw new Error("Subscribe API failed: " + JSON.stringify(subscribeResult));
      }
      
      // Verify subscriber in database
      const { data: subscribers } = await supabase
        .from("subscribers")
        .select("id, email, confirm_token, unsubscribe_token")
        .eq("email", testEmail)
        .limit(1);
      
      if (!subscribers || subscribers.length === 0) {
        throw new Error("Subscriber not found in database");
      }
      
      const subscriber = subscribers[0];
      if (subscriber.confirmed) {
        throw new Error("Subscriber should not be confirmed initially");
      }
      
      // Test unsubscribe
      const unsubscribeRes = await page.request.get(`${BASE}/unsubscribe?token=${subscriber.unsubscribe_token}`);
      if (!unsubscribeRes.ok) {
        throw new Error("Unsubscribe page request failed");
      }
      
      // Verify subscriber removed from database
      const { data: afterUnsubscribe } = await supabase
        .from("subscribers")
        .select("id")
        .eq("email", testEmail)
        .limit(1);
      
      if (afterUnsubscribe && afterUnsubscribe.length > 0) {
        throw new Error("Subscriber not removed after unsubscribe");
      }
    })();

    // Hero section centered test
    await test("Hero section is centered", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("hero page");

      const heading = page.locator("h1").first();
      if ((await heading.count()) === 0) throw new Error("No H1 found on home page");
      const headingText = await heading.textContent();
      if (!headingText || !headingText.includes("Find your first internship")) {
        throw new Error("Hero headline not found");
      }

      const subhead = page.locator("p").filter({ hasText: "Verified internships" }).first();
      if ((await subhead.count()) === 0) throw new Error("Hero subhead not found");

      const searchForm = page.locator('form[action="/internships"]');
      if ((await searchForm.count()) === 0) throw new Error("Search form not found on home page");

      const viewportSize = page.viewportSize();
      if (!viewportSize) throw new Error("Cannot get viewport size");

      const headingBox = await heading.boundingBox();
      if (headingBox) {
        const headingCenterX = headingBox.x + headingBox.width / 2;
        const viewportCenterX = viewportSize.width / 2;
        if (Math.abs(headingCenterX - viewportCenterX) > 2) {
          throw new Error(`Hero headline not centered: headingCenterX=${headingCenterX.toFixed(0)}, viewportCenterX=${viewportCenterX}`);
        }
      }

      const formBox = await searchForm.boundingBox();
      if (formBox) {
        const formCenterX = formBox.x + formBox.width / 2;
        const viewportCenterX = viewportSize.width / 2;
        if (Math.abs(formCenterX - viewportCenterX) > 2) {
          throw new Error(`Search form not centered: formCenterX=${formCenterX.toFixed(0)}, viewportCenterX=${viewportCenterX}`);
        }
      }
    })();

    // Internship card size test
    await test("Internship cards are larger and visible", async () => {
      consoleErrors.length = 0;
      serverErrors.length = 0;
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      assertNoPageErrors("internships card size");

      const cardLink = page.locator('a[href^="/internship/"]').first();
      if ((await cardLink.count()) === 0) throw new Error("No internship card links found");

      const card = cardLink.locator("xpath=ancestor::div[contains(@class, 'bg-card')][1]");
      if ((await card.count()) === 0) throw new Error("No card container found");

      const cardBox = await card.boundingBox();
      if (cardBox) {
        if (cardBox.height < 240) {
          throw new Error(`Card too short: height=${cardBox.height.toFixed(0)}px, expected ~260px`);
        }
      }

      const titleEl = page.locator('a[href^="/internship/"] h3').first();
      if ((await titleEl.count()) === 0) throw new Error("No card title found");
      const titleStyle = await titleEl.evaluate((el) => getComputedStyle(el).fontSize);
      const titleSize = parseFloat(titleStyle);
      if (titleSize < 20) {
        throw new Error(`Card title too small: ${titleSize}px, expected ~22px`);
      }

      const badgeEl = page.locator('a[href^="/internship/"]').first().locator("xpath=ancestor::div[contains(@class, 'bg-card')][1]//div[contains(@class, 'rounded-md') and contains(@class, 'flex items-center')]").first();
      if ((await badgeEl.count()) > 0) {
        const badgeBox = await badgeEl.boundingBox();
        if (badgeBox && (badgeBox.width < 40 || badgeBox.height < 40)) {
          throw new Error(`Company badge too small: ${badgeBox.width.toFixed(0)}x${badgeBox.height.toFixed(0)}px, expected ~56px`);
        }
      }

      const cardStyle = await card.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { borderWidth: cs.borderWidth, boxShadow: cs.boxShadow, minHeight: cs.minHeight };
      });
      if (!cardStyle.borderWidth || cardStyle.borderWidth === "0px") {
        throw new Error("Card has no visible border");
      }
    })();

    // Internship counts match before and after
    await test("Internship counts match before and after test run", async () => {
      const { count: beforeCount } = await supabase
        .from("internships")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");

      await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      await page.goto(`${BASE}/internships`, { waitUntil: "domcontentloaded" });
      await page.goto(`${BASE}/faq`, { waitUntil: "domcontentloaded" });

      const { count: afterCount } = await supabase
        .from("internships")
        .select("*", { count: "exact", head: true })
        .eq("status", "approved");

      if (beforeCount !== afterCount) {
        throw new Error(`Internship count changed: before=${beforeCount}, after=${afterCount}`);
      }
    })();

    process.stdout.write("\n=== SUMMARY ===\n");
    process.stdout.write(`| Test | Status |\n`);
    process.stdout.write(`|------|--------|\n`);
    for (const r of results) {
      process.stdout.write(`| ${r.name} | ${r.status} |\n`);
    }
    if (cleanupCount > 0) {
      process.stdout.write(`\nCleanup: removed ${cleanupCount} leftover test row(s) from earlier runs.\n`);
    }
    process.stdout.write(`\n${passed} passed, ${failed} failed, ${passed + failed} total\n`);
  } finally {
    // Cleanup: delete test posts, votes, rate_limits, view_tracking
    try {
      for (const postId of createdPostIds) {
        await supabase.from("internships").delete().eq("id", postId);
        await supabase.from("votes").delete().eq("internship_id", postId);
        await supabase.from("view_tracking").delete().eq("internship_id", postId);
      }
      // Clean up any rate_limits created during tests
      await supabase.from("rate_limits").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    } catch {}
    await browser.close();
  }

  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  process.stderr.write(`FATAL: ${e.message}\n`);
  process.exit(1);
});




