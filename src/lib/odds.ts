import { getAllMatches, type Match } from "./data";
import { getPrediction } from "./predictions";

// Simple hash function
function h2(id: string, o: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i) + o * 31) | 0;
  return Math.abs(h);
}

const BOOKS = ["Pinnacle","Bet365","DraftKings","FanDuel","Betfair Exchange","William Hill","Stake","Caesars","BetMGM","Unibet"] as const;

export interface BookOdds {
  name: string;
  fetched_at_iso: string;
  decimal: { home: number; draw: number; away: number };
  implied: { home: number; draw: number; away: number };
  devigged: { home: number; draw: number; away: number };
}

export interface MatchOdds {
  match_id: string;
  books: BookOdds[];
  consensus: { home: number; draw: number; away: number };
  agent_implied: { home: number; draw: number; away: number };
  staleness: { oldest_fetched_at_iso: string; age_hours: number; is_stale: boolean };
}

// Pre-computed "realistic" decimal odds triplets with built-in vig (~1.04-1.08)
// Each triplet is [home, draw, away]
const ODDS_POOL: Array<[number,number,number]> = [
  [2.10, 3.40, 3.30], [2.45, 3.20, 2.85], [1.85, 3.60, 4.00],
  [2.80, 3.10, 2.50], [1.65, 3.90, 5.00], [2.25, 3.30, 3.10],
  [3.10, 3.20, 2.20], [1.95, 3.50, 3.60], [2.60, 3.10, 2.70],
  [2.05, 3.40, 3.40], [2.90, 3.10, 2.40], [1.75, 3.70, 4.50],
  [2.40, 3.20, 2.90], [2.15, 3.30, 3.20], [3.30, 3.30, 2.10],
  [1.90, 3.50, 3.80], [2.70, 3.20, 2.55], [2.20, 3.30, 3.15],
  [3.00, 3.20, 2.25], [2.50, 3.20, 2.80],
];

function buildOdds(match: Match): MatchOdds {
  const s0 = h2(match.id, 0);
  const s1 = h2(match.id, 1);

  const numBooks = 3 + (s0 % 2); // 3-4
  const bookIndices: number[] = [];
  const used = new Set<number>();
  let seed = s0;
  while (bookIndices.length < numBooks) {
    const idx = seed % BOOKS.length;
    if (!used.has(idx)) { bookIndices.push(idx); used.add(idx); }
    seed = h2(match.id, seed + 1);
  }

  const pred = getPrediction(match.id);
  const agentImplied = pred?.agent_implied_probability ?? { home: 0.35, draw: 0.25, away: 0.40 };

  const now = new Date("2026-06-10T00:00:00Z");
  const books: BookOdds[] = [];
  let oldestFetched: Date | null = null;

  for (let i = 0; i < bookIndices.length; i++) {
    // Each book gets a different odds triplet
    const poolIdx = (h2(match.id, (i+1)*100 + bookIndices[i]*7)) % ODDS_POOL.length;
    const [dh, dd, da] = ODDS_POOL[poolIdx];

    // Slight variation per book (±0.05)
    const fuzz = (n: number) => Math.round((n + (((h2(match.id, i*3+1) % 11) - 5) / 100)) * 100) / 100;
    const decHome = fuzz(dh), decDraw = fuzz(dd), decAway = fuzz(da);

    const imp = { home: 1/decHome, draw: 1/decDraw, away: 1/decAway };
    const sum = imp.home + imp.draw + imp.away;
    const dev = { home: imp.home/sum, draw: imp.draw/sum, away: imp.away/sum };

    const hoursAgo = i === 0 && (h2(match.id, 99) % 3 === 0) ? 7.5 : (h2(match.id, (i+1)*20) % 6);
    const fetchedAt = new Date(now.getTime() - hoursAgo * 3600000);
    if (!oldestFetched || fetchedAt < oldestFetched) oldestFetched = fetchedAt;

    books.push({
      name: BOOKS[bookIndices[i]],
      fetched_at_iso: fetchedAt.toISOString(),
      decimal: { home: decHome, draw: decDraw, away: decAway },
      implied: { home: Math.round(imp.home*1e4)/1e4, draw: Math.round(imp.draw*1e4)/1e4, away: Math.round(imp.away*1e4)/1e4 },
      devigged: { home: Math.round(dev.home*1e4)/1e4, draw: Math.round(dev.draw*1e4)/1e4, away: Math.round(dev.away*1e4)/1e4 },
    });
  }

  const n = books.length;
  const consensus = {
    home: Math.round((books.reduce((s,b)=>s+b.devigged.home,0)/n)*1e4)/1e4,
    draw: Math.round((books.reduce((s,b)=>s+b.devigged.draw,0)/n)*1e4)/1e4,
    away: Math.round((books.reduce((s,b)=>s+b.devigged.away,0)/n)*1e4)/1e4,
  };

  const ageHours = oldestFetched ? (now.getTime()-oldestFetched.getTime())/3600000 : 0;
  return {
    match_id: match.id,
    books,
    consensus,
    agent_implied: agentImplied,
    staleness: {
      oldest_fetched_at_iso: oldestFetched?.toISOString() ?? now.toISOString(),
      age_hours: Math.round(ageHours*10)/10,
      is_stale: ageHours > 6,
    },
  };
}

const allOdds = new Map<string, MatchOdds>();
export function getAllOdds(): MatchOdds[] {
  if (allOdds.size > 0) return Array.from(allOdds.values());
  for (const m of getAllMatches()) allOdds.set(m.id, buildOdds(m));
  return Array.from(allOdds.values());
}
export function getOdds(matchId: string): MatchOdds | undefined {
  if (allOdds.size === 0) getAllOdds();
  return allOdds.get(matchId);
}
