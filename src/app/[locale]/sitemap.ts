import type { MetadataRoute } from "next";
import { getAllMatches } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://main.d14kxv0xob4cp9.amplifyapp.com";
  const matches = getAllMatches();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
  ];

  const matchRoutes: MetadataRoute.Sitemap = matches.map((m) => ({
    url: `${base}/match/${m.id}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...matchRoutes];
}
