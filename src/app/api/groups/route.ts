import { NextResponse } from "next/server";
import { getGroups, getAllMatches } from "@/lib/data";

export async function GET() {
  const groups = getGroups();
  const allMatches = getAllMatches();
  const result: Record<string, { teams: Array<{ code: string; name: string; fifa_rank: number }>; matches: Array<{ id: string; home: string; away: string }> }> = {};

  for (const g of groups) {
    const groupMatches = allMatches
      .filter((m) => m.group === g.name)
      .map((m) => ({ id: m.id, home: m.home.name, away: m.away.name }));

    result[g.name] = {
      teams: g.teams.map((t) => ({ code: t.code, name: t.name, fifa_rank: t.fifa_rank })),
      matches: groupMatches,
    };
  }

  return NextResponse.json(result);
}
