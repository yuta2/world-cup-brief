import { getAllMatches, getGroups, type Match, type Team } from "@/lib/data";
import { getAllPredictions, getChampion } from "@/lib/predictions";
import Image from "next/image";
import Link from "next/link";

function teamFlagUrl(code: string): string {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
}

export default function Home() {
  const matches = getAllMatches();
  const groups = getGroups();

  const groupMatches = matches.filter((m) => m.stage === "GROUP");
  const r32 = matches.filter((m) => m.stage === "R32");
  const r16 = matches.filter((m) => m.stage === "R16");
  const qf = matches.filter((m) => m.stage === "QF");
  const sf = matches.filter((m) => m.stage === "SF");
  const finalMatch = matches.find((m) => m.stage === "F");
  const thirdPlace = matches.find((m) => m.stage === "3P");

  const predictions = getAllPredictions();
  const champion = getChampion();
  const predMap = new Map(predictions.map((p) => [p.match_id, p]));

  return (
    <main className="min-h-screen bg-[#0A1428] text-white">
      {/* Hero */}
      <section
        className="relative h-[600px] flex items-center justify-center overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0A1428 0%, #1a3a5c 40%, #0d2137 70%, #0A1428 100%)" }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-emerald-500 blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-blue-500 blur-[150px]" />
        </div>
        <div className="relative z-10 text-center px-4">
          <div className="inline-block px-4 py-1 mb-4 text-xs font-mono uppercase tracking-widest text-emerald-400 border border-emerald-500/30 rounded-full bg-emerald-500/10">
            FIFA World Cup 2026
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">
            Road to<br /><span className="text-emerald-400">Glory</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-xl mx-auto">
            AI-powered predictions for all 78 matches across 10 venues.
            Bracket, group standings, and match briefs.
          </p>
        </div>
      </section>

      {/* Champion Banner */}
      {champion && (
        <section className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="inline-block px-4 py-1 mb-3 text-xs font-mono uppercase tracking-widest text-amber-400 border border-amber-500/30 rounded-full bg-amber-500/10">
            Predicted Champion
          </div>
          <div className="text-5xl font-extrabold text-amber-400">{champion}</div>
        </section>
      )}

      {/* Knockout Bracket */}
      <section className="max-w-[1400px] mx-auto px-4 py-16 overflow-x-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">
          Knockout <span className="text-emerald-400">Bracket</span>
        </h2>
        <div className="flex gap-4 min-w-[1100px] justify-center">
          <BracketCol label="ROUND OF 32" matches={r32} predMap={predMap} />
          <BracketCol label="ROUND OF 16" matches={r16} predMap={predMap} />
          <BracketCol label="QUARTER-FINAL" matches={qf} predMap={predMap} />
          <BracketCol label="SEMI-FINAL" matches={sf} predMap={predMap} />
          <div className="flex flex-col gap-8 justify-center min-w-[180px]">
            <div>
              <div className="text-[10px] font-mono text-slate-400 mb-2 text-center">FINAL</div>
              <div className="space-y-2">
                {finalMatch && <BracketTile match={finalMatch} predMap={predMap} />}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-400 mb-2 text-center">THIRD PLACE</div>
              <div className="space-y-2">
                {thirdPlace && <BracketTile match={thirdPlace} predMap={predMap} />}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Group Stage */}
      <section className="max-w-[1400px] mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8 text-center">
          Group <span className="text-emerald-400">Standings</span>
        </h2>
        <p className="text-center text-slate-400 mb-8 text-sm uppercase tracking-wider">PROJECTED</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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
                                width={16}
                                height={12}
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
      </section>

      {/* All Matches */}
      <section className="max-w-[1400px] mx-auto px-4 py-16 border-t border-slate-700/30">
        <h2 className="text-3xl font-bold mb-8 text-center">
          All <span className="text-emerald-400">78</span> Matches
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {matches.map((match) => (
            <Link key={match.id} href={`/match/${match.id}`}
              className="match-card group flex items-center gap-3 p-3 rounded-lg border border-slate-700/30 bg-slate-800/20 hover:bg-slate-800/40 hover:border-emerald-500/30 transition-all"
            >
              <div className="flex-1 text-right text-sm font-medium truncate">{match.home.name}</div>
              <div className="text-xs text-slate-500 font-mono">vs</div>
              <div className="flex-1 text-sm font-medium truncate">{match.away.name}</div>
              <div className="text-[10px] font-mono text-slate-500 px-2 py-0.5 rounded-full border border-slate-700/50">
                {match.roundLabel}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="text-center py-12 text-slate-500 text-xs border-t border-slate-700/20">
        CoderCup 2026 · AI-powered predictions · Not affiliated with FIFA
      </footer>
    </main>
  );
}

/* ─── Bracket components ─── */

function BracketCol({ label, matches, predMap }: { label: string; matches: Match[]; predMap: Map<string, { winner: string }> }) {
  return (
    <div className="flex flex-col gap-2 min-w-[160px] max-w-[180px]">
      <div className="text-[10px] font-mono text-slate-400 mb-1 text-center">{label}</div>
      {matches.map((m) => <BracketTile key={m.id} match={m} predMap={predMap} />)}
    </div>
  );
}

function BracketTile({ match, predMap }: { match: Match; predMap: Map<string, { winner: string }> }) {
  const pred = predMap.get(match.id);
  return (
    <Link href={`/match/${match.id}`}
      className="match-card block p-3 rounded-lg border border-slate-700/40 bg-slate-800/30 hover:bg-slate-800/50 hover:border-emerald-500/30 transition-all group"
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <Image src={teamFlagUrl(match.home.code)} alt={`${match.home.name} flag`} className="w-4 h-3 rounded-sm object-cover" width={16} height={12} />
        <span className="text-xs font-medium truncate">{match.home.code}</span>
        <span className="text-[10px] text-slate-500">vs</span>
        <span className="text-xs font-medium truncate">{match.away.code}</span>
        <Image src={teamFlagUrl(match.away.code)} alt={`${match.away.name} flag`} className="w-4 h-3 rounded-sm object-cover" width={16} height={12} />
      </div>
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-slate-500">{match.venue.city}</div>
        {pred && pred.winner !== "Draw" && (
          <div className="text-[10px] text-emerald-400 font-mono">→ {pred.winner}</div>
        )}
      </div>
    </Link>
  );
}

/* ─── Standings ─── */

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
