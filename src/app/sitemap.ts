import type { MetadataRoute } from "next";
import { calculators } from "@/content/calculators";
import { games } from "@/games/catalog";
import { existsSync } from "node:fs";
import { join } from "node:path";

export const dynamic = "force-static";

const SITE_URL = "https://dagyesan.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  const arcade = ["/games", ...games.map(g => "/games/" + g.slug)];

  const calculatorPages: MetadataRoute.Sitemap = calculators.flatMap((calc) => {
    const pages: MetadataRoute.Sitemap = [
      { url: `${SITE_URL}${calc.path}`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ];
    if (existsSync(join(process.cwd(), "src/app", calc.path.slice(1), "guide/page.tsx"))) {
      pages.push({ url: `${SITE_URL}${calc.path}/guide`, lastModified: now, changeFrequency: "monthly", priority: 0.7 });
    }
    return pages;
  });

  return [...staticPages, ...calculatorPages, ...arcade.map(path=>({url:SITE_URL+path,lastModified:now}))];
}
