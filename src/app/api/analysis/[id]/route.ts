import { getAnalysis } from "@/lib/analysis";
import { getAllMatches } from "@/lib/data";

export async function generateStaticParams() {
  return getAllMatches().map((m) => ({ id: m.id }));
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const a = getAnalysis(params.id);
  if (!a) return new Response("{}", { status: 404 });
  return Response.json(a);
}
