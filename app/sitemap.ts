import { MetadataRoute } from "next";
import { getInternships } from "@/lib/actions/internships";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://internbd.com";

  const staticPages = [
    "/",
    "/internships",
    "/post",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/faq",
    "/for-employers",
    "/safety-tips",
    "/companies",
    "/categories",
    "/locations",
    "/admin/login",
    "/report",
    "/saved",
  ].map((url) => ({
    url: `${baseUrl}${url}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "daily" as "daily" | "weekly" | "always" | "hourly" | "monthly" | "yearly" | "never",
    priority: url === "/" ? 1 : 0.8,
  }));

  const { internships } = await getInternships({ limit: 1000, sort: "newest" });

  const internshipUrls = (internships || []).map((internship) => ({
    url: `${baseUrl}/internship/${internship.id}`,
    lastModified: internship.created_at || new Date().toISOString(),
    changeFrequency: "weekly" as "daily" | "weekly" | "always" | "hourly" | "monthly" | "yearly" | "never",
    priority: 0.8,
  }));

  return [...staticPages, ...internshipUrls];
}
