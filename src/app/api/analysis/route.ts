import { getAllAnalyses } from "@/lib/analysis";

export async function GET() {
  return Response.json(getAllAnalyses());
}
