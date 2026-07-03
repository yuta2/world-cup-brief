import { fixtures } from "./fixtures";

export interface Team {
  code: string;
  name: string;
  fifa_rank: number;
  group: string;
}

export interface Match {
  id: string;
  stage: "GROUP" | "R32" | "R16" | "QF" | "SF" | "F" | "3P";
  group?: string;
  home: Team;
  away: Team;
  kickoff: string;
  venue: { city: string; stadium: string };
  roundLabel: string;
}

export interface Group {
  name: string;
  teams: Team[];
}

const TEAMS: Record<string, Team> = {};
for (const [code, t] of Object.entries(fixtures.teams)) {
  TEAMS[code] = { code, name: t.name, fifa_rank: t.fifa_rank, group: t.group };
}

const VENUES = fixtures.venues;
const GROUP_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

function generateGroupMatches(): Match[] {
  const matches: Match[] = [];
  let matchNum = 0;
  for (const group of GROUP_LABELS) {
    const codes = fixtures.groups[group];
    if (!codes || codes.length !== 4) continue;
    const pairs: [number, number][] = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
    for (const [h, a] of pairs) {
      const home = TEAMS[codes[h]];
      const away = TEAMS[codes[a]];
      if (!home || !away) continue;
      const venue = VENUES[matchNum % VENUES.length];
      const day = 11 + Math.floor(matchNum / 6);
      const hour = 13 + (matchNum % 4) * 3;
      const kickoff = `2026-06-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00Z`;
      matches.push({
        id: `${home.code}-vs-${away.code}-${kickoff.slice(0, 10)}`,
        stage: "GROUP",
        group,
        home,
        away,
        kickoff,
        venue: { city: venue.city, stadium: venue.stadium },
        roundLabel: `GROUP ${group}`,
      });
      matchNum++;
    }
  }
  return matches;
}

function generateKoMatches(): Match[] {
  const matches: Match[] = [];
  const stages: Array<{ stage: Match["stage"]; label: string; count: number }> = [
    { stage: "R32", label: "R32", count: 16 },
    { stage: "R16", label: "ROUND OF 16", count: 8 },
    { stage: "QF", label: "QUARTER-FINAL", count: 4 },
    { stage: "SF", label: "SEMI-FINAL", count: 2 },
    { stage: "3P", label: "THIRD-PLACE PLAYOFF", count: 1 },
    { stage: "F", label: "FINAL", count: 1 },
  ];
  const allTeamCodes = Object.keys(TEAMS);
  let koNum = 0;
  for (const { stage, label, count } of stages) {
    for (let i = 0; i < count; i++) {
      const hIdx = (koNum * 2) % allTeamCodes.length;
      const aIdx = (koNum * 2 + 1) % allTeamCodes.length;
      const home = TEAMS[allTeamCodes[hIdx]];
      const away = TEAMS[allTeamCodes[aIdx]];
      const venue = VENUES[koNum % VENUES.length];
      const baseDay = stage === "F" ? 19 : stage === "3P" ? 18 : stage === "SF" ? 16 : stage === "QF" ? 13 : stage === "R16" ? 2 : 27;
      const adjDay = baseDay + Math.floor(koNum / 4);
      const kickoff = `2026-07-${String(adjDay).padStart(2, "0")}T${16 + (i % 3) * 3}:00:00Z`;
      matches.push({
        id: `${home.code}-vs-${away.code}-${kickoff.slice(0, 10)}`,
        stage,
        home,
        away,
        kickoff,
        venue: { city: venue.city, stadium: venue.stadium },
        roundLabel: label,
      });
      koNum++;
    }
  }
  return matches;
}

const MATCHES: Match[] = [...generateGroupMatches(), ...generateKoMatches()];

export function getAllMatches(): Match[] {
  return MATCHES;
}

export function getMatch(id: string): Match | undefined {
  return MATCHES.find((m) => m.id === id);
}

export function getGroups(): Group[] {
  return GROUP_LABELS.map((g) => {
    const codes = fixtures.groups[g] || [];
    return {
      name: g,
      teams: codes.map((c) => TEAMS[c]).filter(Boolean),
    };
  });
}

export function getAllTeams(): Team[] {
  return Object.values(TEAMS);
}
