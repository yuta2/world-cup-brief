import { getLineup } from "@/lib/lineups";
import { getAllMatches } from "@/lib/data";

export async function generateStaticParams() {
  return getAllMatches().map((m) => ({ id: m.id }));
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const lu = getLineup(params.id);
  if (!lu) return new Response("{}", { status: 404 });
  return Response.json(lu);
}
