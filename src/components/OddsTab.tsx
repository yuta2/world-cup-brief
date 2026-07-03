"use client";

import { useEffect, useState } from "react";

interface BookData {
  name: string;
  decimal: { home: number; draw: number; away: number };
  devigged: { home: number; draw: number; away: number };
}

interface OddsData {
  books: BookData[];
  consensus: { home: number; draw: number; away: number };
  agent_implied: { home: number; draw: number; away: number };
  staleness: { is_stale: boolean; age_hours: number };
}

function ProbBar({ label, pct, agentPct }: { label: string; pct: number; agentPct?: number }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="text-xs text-slate-400 w-10 text-right">{label}</span>
      <div className="flex-1 h-5 bg-slate-700/30 rounded relative overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-emerald-500/60 rounded transition-all"
          style={{ width: `${Math.round(pct * 100)}%` }}
        />
        {agentPct !== undefined && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_4px_rgba(251,191,36,0.6)]"
            style={{ left: `${Math.round(agentPct * 100)}%` }}
            title={`Agent: ${Math.round(agentPct * 100)}%`}
          />
        )}
      </div>
      <span className="text-xs text-slate-300 w-8">{Math.round(pct * 100)}%</span>
    </div>
  );
}

export default function OddsTab({ matchId }: { matchId: string }) {
  const [data, setData] = useState<OddsData | null>(null);

  useEffect(() => {
    fetch(`/api/odds/${matchId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, [matchId]);

  if (!data) {
    return <div className="text-slate-400 text-sm animate-pulse">Loading odds…</div>;
  }

  const { books, consensus, agent_implied, staleness } = data;

  return (
    <div>
      {staleness.is_stale && (
        <div className="mb-4 px-3 py-2 bg-amber-900/20 border border-amber-700/40 rounded-lg text-amber-200 text-xs">
          ⚠ Odds may be stale (oldest: {Math.round(staleness.age_hours)}h ago)
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-700/40 text-slate-400 text-xs uppercase tracking-wider">
              <th className="py-2 pr-3">Bookmaker</th>
              <th className="py-2 px-2 text-right">H</th>
              <th className="py-2 px-2 text-right">D</th>
              <th className="py-2 px-2 text-right">A</th>
              <th className="py-2 px-2 text-right">H%</th>
              <th className="py-2 px-2 text-right">D%</th>
              <th className="py-2 px-2 text-right">A%</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.name} className="border-b border-slate-700/20 hover:bg-slate-800/30">
                <td className="py-2 pr-3 text-slate-200">{b.name}</td>
                <td className="py-2 px-2 text-right font-mono text-slate-300">{b.decimal.home.toFixed(2)}</td>
                <td className="py-2 px-2 text-right font-mono text-slate-300">{b.decimal.draw.toFixed(2)}</td>
                <td className="py-2 px-2 text-right font-mono text-slate-300">{b.decimal.away.toFixed(2)}</td>
                <td className="py-2 px-2 text-right font-mono text-slate-400">{Math.round(b.devigged.home*100)}%</td>
                <td className="py-2 px-2 text-right font-mono text-slate-400">{Math.round(b.devigged.draw*100)}%</td>
                <td className="py-2 px-2 text-right font-mono text-slate-400">{Math.round(b.devigged.away*100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-700/30">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Market Consensus vs Agent
        </h4>
        <ProbBar label="Home" pct={consensus.home} agentPct={agent_implied.home} />
        <ProbBar label="Draw" pct={consensus.draw} agentPct={agent_implied.draw} />
        <ProbBar label="Away" pct={consensus.away} agentPct={agent_implied.away} />
        <p className="text-xs text-slate-500 mt-1.5">
          Market consensus bar · amber line = agent&apos;s pick
        </p>
      </div>
    </div>
  );
}
