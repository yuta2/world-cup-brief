import { getAllMatches } from "@/lib/data";

export async function GET() {
  const matches = getAllMatches();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://codercup.ai";

  const urls = [`${baseUrl}/`, ...matches.map((m) => `${baseUrl}/match/${m.id}`)];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>
    <loc>${url}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`).join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml" },
  });
}
