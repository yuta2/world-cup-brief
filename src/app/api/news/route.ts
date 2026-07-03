import { getAllNews } from "@/lib/news";

export async function GET() {
  return Response.json(getAllNews());
}
