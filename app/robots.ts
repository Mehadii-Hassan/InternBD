import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/post",
          "/report",
          "/contact",
          "/saved",
          "/go/",
          "/_next/",
          "/api/",
        ],
      },
    ],
    sitemap: "https://internbd.com/sitemap.xml",
    host: "https://internbd.com",
  };
}