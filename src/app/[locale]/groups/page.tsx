import { getGroups, getAllMatches, type Team, type Match } from "@/lib/data";
import Image from "next/image";
import Link from "next/link";

function teamFlagUrl(code: string): string {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
}

export default function GroupsPage() {
  const groups = getGroups();
  const allMatches = getAllMatches();
  const groupMatches = allMatches.filter((m) => m.stage === "GROUP");

  return (
    <main className="min-h-screen bg-[#0A1428] text-white py-12">
      <div className="max-w-[1400px] mx-auto px-4">
        <h1 className="text-3xl font-bold mb-2 text-center">
          Group <span className="text-emerald-400">Standings</span>
        </h1>
        <p className="text-center text-slate-400 mb-8 text-sm uppercase tracking-wider">PROJECTED</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {groups.map((group) => {
            const gMatches = groupMatches.filter((m) => m.group === group.name);
            const standings = computeStandings(group.teams, gMatches);
            return (
              <div key={group.name} className="group-table rounded-xl border border-slate-700/50 bg-slate-800/30 p-4">
                <h3 className="text-sm font-bold text-slate-300 mb-3 font-mono">GROUP {group.name}</h3>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-700/50">
                      <th className="text-left py-1 font-medium">#</th>
                      <th className="text-left py-1 font-medium">Team</th>
                      <th className="text-center py-1 font-medium">P</th>
                      <th className="text-center py-1 font-medium">W</th>
                      <th className="text-center py-1 font-medium">D</th>
                      <th className="text-center py-1 font-medium">L</th>
                      <th className="text-center py-1 font-medium">GF</th>
                      <th className="text-center py-1 font-medium">GA</th>
                      <th className="text-center py-1 font-medium">GD</th>
                      <th className="text-center py-1 font-medium font-bold">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, i) => (
                      <tr key={row.team.code} className={i < 2 ? "text-white" : "text-slate-400"}>
                        <td className="py-1.5">{i + 1}</td>
                        <td className="py-1.5">
                          <Link
                            href={`/match/${gMatches.find(m => m.home.code === row.team.code || m.away.code === row.team.code)?.id || gMatches[0]?.id || "#"}`}
                            className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                          >
                            <Image
                              src={teamFlagUrl(row.team.code)}
                              alt={`${row.team.name} flag`}
                              className="w-4 h-3 rounded-sm object-cover"
                              width={16} height={12}
                            />
                            {row.team.name.length > 12 ? row.team.name.slice(0, 11) + "…" : row.team.name}
                          </Link>
                        </td>
                        <td className="text-center py-1.5">{row.played}</td>
                        <td className="text-center py-1.5">{row.wins}</td>
                        <td className="text-center py-1.5">{row.draws}</td>
                        <td className="text-center py-1.5">{row.losses}</td>
                        <td className="text-center py-1.5">{row.gf}</td>
                        <td className="text-center py-1.5">{row.ga}</td>
                        <td className="text-center py-1.5">{row.gd > 0 ? "+" : ""}{row.gd}</td>
                        <td className="text-center py-1.5 font-bold text-emerald-400">{row.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link href="/" className="text-emerald-400 hover:underline text-sm">← Back to bracket</Link>
        </div>
      </div>
    </main>
  );
}

/* ─── Standings logic ─── */

interface StandingRow { team: Team; played: number; wins: number; draws: number; losses: number; gf: number; ga: number; gd: number; pts: number; }

function computeStandings(teams: Team[], matches: Match[]): StandingRow[] {
  const map = new Map<string, StandingRow>();
  for (const t of teams) map.set(t.code, { team: t, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, gd: 0, pts: 0 });
  for (const m of matches) {
    const hg = predGoal(m.home.fifa_rank, m.away.fifa_rank);
    const ag = predGoal(m.away.fifa_rank, m.home.fifa_rank);
    const h = map.get(m.home.code)!; const a = map.get(m.away.code)!;
    h.played++; a.played++; h.gf += hg; a.ga += hg; a.gf += ag; h.ga += ag;
    if (hg > ag) { h.wins++; a.losses++; h.pts += 3; }
    else if (ag > hg) { a.wins++; h.losses++; a.pts += 3; }
    else { h.draws++; a.draws++; h.pts++; a.pts++; }
  }
  const rows = Array.from(map.values());
  for (const r of rows) r.gd = r.gf - r.ga;
  return rows.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
}

function predGoal(rankA: number, rankB: number): number {
  const d = rankB - rankA;
  if (d > 30) return 2 + Math.floor(Math.random() * 3);
  if (d > 15) return 1 + Math.floor(Math.random() * 2);
  if (d > 5) return 1;
  return Math.random() > 0.6 ? 1 : 0;
}
