import { getAllOdds, getOdds } from "@/lib/odds";

export async function generateStaticParams() {
  return getAllOdds().map((o) => ({ id: o.match_id }));
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const odds = getOdds(params.id);
  if (!odds) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(odds);
}
