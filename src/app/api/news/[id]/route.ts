import { getNews } from "@/lib/news";
import { getAllMatches } from "@/lib/data";

export async function generateStaticParams() {
  return getAllMatches().map((m) => ({ id: m.id }));
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const n = getNews(params.id);
  if (!n) return new Response("{}", { status: 404 });
  return Response.json(n);
}
