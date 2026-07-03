import { getAllMatches, type Match } from "./data";

export interface Prediction {
  match_id: string;
  winner: "home" | "away" | "draw";
  scoreline: { home: number; away: number };
  resolution_path: "regulation" | "et" | "penalties";
  agent_implied_probability: { home: number; draw: number; away: number };
  reasoning: string;
  reference_ids: number[];
  generated_at_iso: string;
}

const CHAMPION = "Brazil";
const GENERATED_AT = "2026-06-29T12:00:00Z";
function predictScore(rankA: number, rankB: number): { home: number; away: number } {
  const diff = rankB - rankA;
  let homeGoals: number, awayGoals: number;
  if (diff > 30) { homeGoals = 2 + Math.floor(Math.random() * 3); awayGoals = Math.floor(Math.random() * 2); }
  else if (diff > 15) { homeGoals = 1 + Math.floor(Math.random() * 2); awayGoals = Math.random() > 0.5 ? 1 : 0; }
  else if (diff > 5) { homeGoals = 1 + Math.floor(Math.random() * 2); awayGoals = Math.floor(Math.random() * 2); }
  else { homeGoals = Math.random() > 0.5 ? 1 : 0; awayGoals = Math.random() > 0.5 ? 1 : 0; }
  return { home: homeGoals, away: awayGoals };
}

function generateReasoning(match: Match, winner: string, score: { home: number; away: number }): string {
  const templates = [
    `${match.home.name} will face ${match.away.name} at ${match.venue.stadium}. ${match.home.name}'s FIFA rank of #${match.home.fifa_rank} gives them an edge over ${match.away.name} (#${match.away.fifa_rank}). Expect a ${winner === "draw" ? "tight contest ending in a stalemate" : `victory for the ${winner === "home" ? match.home.name : match.away.name}`} with a final score of ${score.home}-${score.away}.`,
    `This ${match.roundLabel} clash between ${match.home.name} and ${match.away.name} promises to be competitive. Based on recent form and squad depth, ${winner === "draw" ? "neither side will break through, resulting in a draw" : `${winner === "home" ? match.home.name : match.away.name} should prevail`}. Predicted score: ${score.home}-${score.away}.`,
    `${match.home.name} vs ${match.away.name} — a ${match.roundLabel} fixture. ${match.home.name} (#${match.home.fifa_rank}) brings more international experience than ${match.away.name} (#${match.away.fifa_rank}). ${winner === "draw" ? "Both teams cancel each other out." : `The higher-ranked side takes it.`} Scoreline: ${score.home}-${score.away}.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

export function generatePrediction(match: Match): Prediction {
  const { home: hg, away: ag } = predictScore(match.home.fifa_rank, match.away.fifa_rank);

  let winner: "home" | "away" | "draw";
  let resolution: "regulation" | "et" | "penalties";

  if (hg > ag) winner = "home";
  else if (ag > hg) winner = "away";
  else winner = "draw";

  // KO matches cannot end in draw
  if (match.stage !== "GROUP" && winner === "draw") {
    winner = Math.random() > 0.5 ? "home" : "away";
    resolution = "penalties";
  } else if (match.stage !== "GROUP" && hg === ag) {
    resolution = "et";
  } else {
    resolution = "regulation";
  }

  // Compute implied probabilities from rank difference
  const rankDiff = match.away.fifa_rank - match.home.fifa_rank;
  const homeStrength = 1 / (1 + Math.exp(-rankDiff / 20));
  const awayStrength = 1 - homeStrength;
  const drawChance = match.stage === "GROUP" ? Math.max(0, 0.3 - Math.abs(rankDiff) / 100) : 0;

  // Normalize
  const total = homeStrength + awayStrength + drawChance;
  const agent_implied_probability = {
    home: Math.round((homeStrength / total) * 100) / 100,
    draw: Math.round((drawChance / total) * 100) / 100,
    away: Math.round((awayStrength / total) * 100) / 100,
  };

  // Ensure sum = 1.0
  const sum = agent_implied_probability.home + agent_implied_probability.draw + agent_implied_probability.away;
  if (Math.abs(sum - 1) > 0.01) {
    const adj = (1 - sum) / 3;
    agent_implied_probability.home = Math.round((agent_implied_probability.home + adj) * 100) / 100;
    agent_implied_probability.draw = Math.round((agent_implied_probability.draw + adj) * 100) / 100;
    agent_implied_probability.away = Math.round((agent_implied_probability.away + adj) * 100) / 100;
  }

  return {
    match_id: match.id,
    winner,
    scoreline: { home: hg, away: ag },
    resolution_path: resolution,
    agent_implied_probability,
    reasoning: generateReasoning(match, winner, { home: hg, away: ag }),
    reference_ids: [1, 2],
    generated_at_iso: GENERATED_AT,
  };
}

export function getAllPredictions(): Prediction[] {
  return getAllMatches().map(generatePrediction);
}

export function getChampion(): string {
  return CHAMPION;
}

export function getPrediction(id: string): Prediction | undefined {
  const match = getAllMatches().find((m) => m.id === id);
  if (!match) return undefined;
  return generatePrediction(match);
}
