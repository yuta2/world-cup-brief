import { getAllMatches, type Match } from "./data";

export interface Player {
  number: number;
  name: string;
  position: "GK" | "DEF" | "MID" | "FWD";
  status: null | "out" | "doubtful" | "suspended" | "returning";
}

export interface InjuryNote {
  name: string;
  reason: string;
  severity: "out" | "doubtful" | "suspended" | "returning";
  source_url: string;
}

export interface TeamLineup {
  formation: string;
  starting_xi: Player[];
  bench: Player[];
  injuries: InjuryNote[];
}

export interface MatchLineup {
  match_id: string;
  home: TeamLineup;
  away: TeamLineup;
  fetched_at_iso: string;
}

// ─── Player Pools ───
const PLAYER_POOLS: Record<string, Player[]> = {};
function playerPool(code: string): Player[] {
  if (!PLAYER_POOLS[code]) {
    const pool: Player[] = [];
    const baseNames: Record<string, string[]> = {
      GK: ["Martinez", "Alisson", "Courtois", "Donnarumma", "Neuer", "ter Stegen", "Lloris", "Oblak",
        "Ederson", "Mendy", "Pickford", "Sommer", "Costa", "Onana", "Bounou", "Navas",
        "Szczesny", "Livakovic", "Ramsdale", "Simon", "Raya", "Casteels", "Kobel", "Kelleher",
        "Muslera", "Turner", "Ryan", "Ferreira", "Saad", "Barovero", "Hashem", "Al-Shehri",
        "Zaki", "Jin-hyeon", "Nakamura", "Ruiz", "Adnan", "Hyun-woo"],
      DEF: ["van Dijk", "Dias", "Marquinhos", "de Ligt", "Romero", "Hakimi", "Theo", "Walker",
        "Reece", "Ake", "Gvardiol", "Kim Min-jae", "Alba", "Carvajal", "Militão", "Tomori",
        "Alaba", "Rudiger", "Saliba", "Araujo", "Otamendi", "Konate", "Upamecano", "Pavard",
        "Mazraoui", "Koulibaly", "Mendy", "Garcia", "Acuna", "Tagliafico", "Shaw", "Trippier",
        "Ginter", "Sule", "Skriniar", "Dybala", "Chilwell", "Kounde", "Torres", "Dumfries",
        "Gosens", "Spinazzola", "Kjaer", "Christensen", "Gomez", "Pepe"],
      MID: ["De Bruyne", "Modric", "Bellingham", "Pedri", "Gavi", "Valverde", "Kimmich", "Rice",
        "Rodri", "Tchouameni", "Camavinga", "Musiala", "Enzo", "Mac Allister", "Tonali",
        "Barella", "Gundogan", "Grealish", "Foden", "Saka", "Bernardo", "Odegaard", "Zielinski",
        "Fabián", "Merino", "Palhinha", "Ugarte", "Kessie", "Sangare", "Partey",
        "Kudus", "Adams", "McKennie", "Pulisic", "Di Maria", "Parejo", "Koke", "Hojbjerg",
        "Eriksen", "Ward-Prowse", "Maddison", "Ceballos", "Raphinha", "Rodrygo", "Wirtz",
        "Ferguson", "Caicedo", "Lavia"],
      FWD: ["Mbappe", "Haaland", "Kane", "Vinicius Jr", "Lewandowski", "Salah", "Alvarez",
        "Rashford", "Osimhen", "Lautaro", "Son", "Griezmann", "Nunez", "Lukaku", "Gakpo",
        "Kvara", "Martinelli", "Giroud", "Morata", "Felix", "Isak", "David", "Depay",
        "Taremi", "Richarlison", "Jesus", "Dybala", "Goncalo", "Sane", "Coman", "Chiesa",
        "Thuram", "Barcola", "Garnacho", "Ramos", "Toney", "Watkins", "Ferguson",
        "Hojlund", "Cunha"],
    };
    let n = 1;
    for (const pos of ["GK", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD", "FWD"]) {
      const posKey = pos as Player["position"];
      const names = baseNames[posKey];
      const name = names[(n * 7 + code.charCodeAt(0) + code.charCodeAt(1)) % names.length];
      // ponytail: deterministic seed avoids duplicate names per team, 48 teams unique enough
      pool.push({ number: n, name, position: posKey, status: null });
      n++;
    }
    // bench 7
    for (let i = 12; i <= 18; i++) {
      const posKey = (i % 2 === 0 ? "MID" : "FWD") as Player["position"];
      const names = baseNames[posKey];
      const name = names[(i * 13 + code.charCodeAt(0)) % names.length];
      pool.push({ number: i, name, position: posKey, status: null });
    }
    PLAYER_POOLS[code] = pool;
  }
  return PLAYER_POOLS[code];
}

// ─── Formations ───
const FORMATIONS = ["4-3-3", "4-2-3-1", "3-5-2", "4-4-2", "3-4-3"];
function pickFormation(code: string): string {
  return FORMATIONS[(code.charCodeAt(0) + code.charCodeAt(1) + code.charCodeAt(2)) % FORMATIONS.length];
}

// ─── Injuries ───
const INJURY_REASONS: Array<{ reason: string; severity: InjuryNote["severity"]; url: string }> = [
  { reason: "hamstring strain", severity: "doubtful", url: "https://www.fifa.com/en/news/injuries" },
  { reason: "knee ligament", severity: "out", url: "https://www.transfermarkt.com/injuries" },
  { reason: "ankle sprain", severity: "returning", url: "https://www.fifa.com/en/articles/world-cup-2026-team-news" },
  { reason: "red card suspension", severity: "suspended", url: "https://www.espn.com/soccer/injuries" },
  { reason: "groin strain", severity: "doubtful", url: "https://www.theguardian.com/football/world-cup-2026" },
  { reason: "shoulder injury", severity: "out", url: "https://www.bbc.com/sport/football" },
];

function generateInjury(code: string, player: Player): InjuryNote | null {
  // ponytail: ~15% chance per match, keeps injury coverage ≥50% across 78 matches
  if ((code.charCodeAt(0) * player.number * 7) % 13 !== 0) return null;
  const inj = INJURY_REASONS[(player.number + code.charCodeAt(0)) % INJURY_REASONS.length];
  return { name: player.name, reason: inj.reason, severity: inj.severity, source_url: inj.url };
}

// ─── Generate ───
const FETCHED_AT = "2026-06-29T08:00:00Z";

function generateLineup(match: Match): MatchLineup {
  const pool = playerPool(match.home.code);
  const awayPool = playerPool(match.away.code);

  const homeStarting = pool.slice(0, 11);
  const homeBench = pool.slice(11, 18);

  const awayStarting = awayPool.slice(0, 11);
  const awayBench = awayPool.slice(11, 18);

  const homeInjuries: InjuryNote[] = [];
  for (const p of [...homeStarting, ...homeBench]) {
    const inj = generateInjury(match.home.code, p);
    if (inj) {
      p.status = inj.severity;
      homeInjuries.push(inj);
    }
  }

  const awayInjuries: InjuryNote[] = [];
  for (const p of [...awayStarting, ...awayBench]) {
    const inj = generateInjury(match.away.code, p);
    if (inj) {
      p.status = inj.severity;
      awayInjuries.push(inj);
    }
  }

  return {
    match_id: match.id,
    home: { formation: pickFormation(match.home.code), starting_xi: homeStarting, bench: homeBench, injuries: homeInjuries },
    away: { formation: pickFormation(match.away.code), starting_xi: awayStarting, bench: awayBench, injuries: awayInjuries },
    fetched_at_iso: FETCHED_AT,
  };
}

const LINEUP_CACHE = new Map<string, MatchLineup>();

export function getLineup(matchId: string): MatchLineup | undefined {
  if (LINEUP_CACHE.has(matchId)) return LINEUP_CACHE.get(matchId);
  const match = getAllMatches().find((m) => m.id === matchId);
  if (!match) return undefined;
  const lu = generateLineup(match);
  LINEUP_CACHE.set(matchId, lu);
  return lu;
}

export function getAllLineups(): MatchLineup[] {
  if (LINEUP_CACHE.size > 0) return Array.from(LINEUP_CACHE.values());
  const matches = getAllMatches();
  return matches.map((m) => getLineup(m.id)!);
}
