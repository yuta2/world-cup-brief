import { NextResponse } from "next/server";
import { getAllPredictions, getChampion } from "@/lib/predictions";

export async function GET() {
  const predictions = getAllPredictions();
  return NextResponse.json({
    champion: getChampion(),
    predictions,
    generated_at_iso: predictions[0]?.generated_at_iso || "2026-06-29T12:00:00Z",
  });
}
