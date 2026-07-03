import { NextResponse } from "next/server";
import { getAllMatches } from "@/lib/data";

export async function GET() {
  const matches = getAllMatches().map((m) => ({
    id: m.id,
    home: m.home.name,
    away: m.away.name,
    home_code: m.home.code,
    away_code: m.away.code,
    group_or_round: m.roundLabel,
    kickoff_iso: m.kickoff,
    venue: { city: m.venue.city, stadium: m.venue.stadium },
  }));
  return NextResponse.json(matches);
}
