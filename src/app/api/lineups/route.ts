import { getAllLineups } from "@/lib/lineups";

export async function GET() {
  return Response.json(getAllLineups());
}
