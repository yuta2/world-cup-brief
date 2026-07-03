import { getAllOdds } from "@/lib/odds";

export async function GET() {
  return Response.json(getAllOdds());
}
