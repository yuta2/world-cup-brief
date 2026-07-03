import { NextResponse } from "next/server";
import { getAllTeams } from "@/lib/data";

export async function GET() {
  const teams = getAllTeams().map((t) => ({
    slug: t.code,
    name: t.name,
    group: t.group,
    fifa_rank: t.fifa_rank,
  }));
  return NextResponse.json(teams);
}
