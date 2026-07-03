import { getLineup, type Player } from "@/lib/lineups";

/* ─── Pitch SVG ─── */
function PitchDiagram({
  formation,
  players,
  label,
}: {
  formation: string;
  players: Player[];
  label: string;
}) {
  const W = 240, H = 440, M = 20;
  const layout = formationToCoords(formation, W, H, M);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
        {formation}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-48" role="img" aria-label={`${label} formation diagram: ${formation}`}>
        {/* grass */}
        <rect x={0} y={0} width={W} height={H} fill="#0d2818" rx={4} />
        {/* pitch markings */}
        <rect x={4} y={4} width={W - 8} height={H - 8} fill="none" stroke="#1a5c2e" strokeWidth={1.5} rx={2} />
        <line x1={4} y1={H / 2} x2={W - 4} y2={H / 2} stroke="#1a5c2e" strokeWidth={1} />
        <circle cx={W / 2} cy={H / 2} r={20} fill="none" stroke="#1a5c2e" strokeWidth={1} />
        <rect x={W / 2 - 16} y={4} width={32} height={14} fill="none" stroke="#1a5c2e" strokeWidth={1} rx={2} />
        <rect x={W / 2 - 16} y={H - 18} width={32} height={14} fill="none" stroke="#1a5c2e" strokeWidth={1} rx={2} />
        <rect x={W / 2 - 30} y={6} width={18} height={8} fill="none" stroke="#1a5c2e" strokeWidth={1} />
        <rect x={W / 2 - 30} y={H - 14} width={18} height={8} fill="none" stroke="#1a5c2e" strokeWidth={1} />
        <rect x={W / 2 + 12} y={6} width={18} height={8} fill="none" stroke="#1a5c2e" strokeWidth={1} />
        <rect x={W / 2 + 12} y={H - 14} width={18} height={8} fill="none" stroke="#1a5c2e" strokeWidth={1} />
        {/* center dot */}
        <circle cx={W / 2} cy={H / 2} r={2} fill="#1a5c2e" />
        {/* players */}
        {players.map((p, i) => {
          const pos = layout[i % 11];
          if (!pos) return null;
          return (
            <g key={i}>
              <circle cx={pos.x} cy={pos.y} r={7} fill="#0A1428" stroke={p.status ? "#f59e0b" : "#10b981"} strokeWidth={1.5} />
              <text x={pos.x} y={pos.y + 3} textAnchor="middle" fill="#e2e8f0" fontSize={7} fontWeight={600}>
                {p.number}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="text-[9px] text-slate-500 text-center leading-tight">{label}</div>
    </div>
  );
}

function formationToCoords(
  f: string,
  W: number,
  H: number,
  M: number,
): { x: number; y: number }[] {
  const parts = f.split("-").map(Number);
  const rows = parts.length;
  const innerH = H - 2 * M;
  const rowH = innerH / (rows - 1);
  const innerW = W - 2 * M;
  const coords: { x: number; y: number }[] = [];

  for (let r = 0; r < rows; r++) {
    const count = parts[r];
    const y = M + r * rowH;
    for (let c = 0; c < count; c++) {
      const x = count === 1 ? W / 2 : M + (innerW * (c + 1)) / (count + 1);
      coords.push({ x, y });
    }
  }
  return coords;
}

/* ─── Lineup Tab ─── */
function PlayerRow({ player }: { player: Player }) {
  return (
    <div className={`flex items-center gap-2 py-1.5 border-b border-slate-700/20 text-sm ${player.status ? "opacity-80" : ""}`}>
      <span className="w-6 text-center text-[10px] font-mono text-slate-500">{player.number}</span>
      <span className={`flex-1 ${player.status ? "text-amber-400" : "text-slate-200"}`}>
        {player.name}
        {player.status && (
          <span className="ml-1.5 text-[10px] uppercase tracking-wider text-amber-500/70">
            ⚠ {player.status}
          </span>
        )}
      </span>
      <span className="text-[10px] font-mono text-slate-500 uppercase">{player.position}</span>
    </div>
  );
}

export default function LineupsTab({ matchId }: { matchId: string }) {
  const lu = getLineup(matchId);
  if (!lu) return <div className="text-slate-500 text-sm p-4">—</div>;

  return (
    <div role="tabpanel" aria-label="Lineups" className="lineups-tab">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Home */}
        <div>
          <h3 className="text-sm font-bold text-slate-200 mb-3 text-center">{lu.home.starting_xi.length > 0 ? lu.home.formation : "?"}</h3>
          <div className="mb-5">
            <PitchDiagram formation={lu.home.formation} players={lu.home.starting_xi} label="Starting XI" />
          </div>
          <div className="space-y-0">
            {lu.home.starting_xi.map((p, i) => (
              <PlayerRow key={i} player={p} />
            ))}
          </div>
          {lu.home.bench.length > 0 && (
            <details className="mt-2">
              <summary className="text-[10px] uppercase tracking-wider text-slate-500 cursor-pointer hover:text-slate-300 transition-colors">
                Bench ({lu.home.bench.length})
              </summary>
              <div className="space-y-0 mt-1">
                {lu.home.bench.map((p, i) => (
                  <PlayerRow key={i} player={p} />
                ))}
              </div>
            </details>
          )}
          {lu.home.injuries.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-700/30">
              <div className="text-[10px] uppercase tracking-wider text-amber-500/70 mb-1">Injuries &amp; Notes</div>
              {lu.home.injuries.map((i, j) => (
                <div key={j} className="text-xs text-slate-400">
                  {i.name} · {i.reason} · <span className="text-amber-400">{i.severity}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* VS */}
        <div className="flex items-center justify-center">
          <div className="text-2xl font-extralight text-slate-600">VS</div>
        </div>

        {/* Away */}
        <div>
          <h3 className="text-sm font-bold text-slate-200 mb-3 text-center">{lu.away.starting_xi.length > 0 ? lu.away.formation : "?"}</h3>
          <div className="mb-5">
            <PitchDiagram formation={lu.away.formation} players={lu.away.starting_xi} label="Starting XI" />
          </div>
          <div className="space-y-0">
            {lu.away.starting_xi.map((p, i) => (
              <PlayerRow key={i} player={p} />
            ))}
          </div>
          {lu.away.bench.length > 0 && (
            <details className="mt-2">
              <summary className="text-[10px] uppercase tracking-wider text-slate-500 cursor-pointer hover:text-slate-300 transition-colors">
                Bench ({lu.away.bench.length})
              </summary>
              <div className="space-y-0 mt-1">
                {lu.away.bench.map((p, i) => (
                  <PlayerRow key={i} player={p} />
                ))}
              </div>
            </details>
          )}
          {lu.away.injuries.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-700/30">
              <div className="text-[10px] uppercase tracking-wider text-amber-500/70 mb-1">Injuries &amp; Notes</div>
              {lu.away.injuries.map((i, j) => (
                <div key={j} className="text-xs text-slate-400">
                  {i.name} · {i.reason} · <span className="text-amber-400">{i.severity}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
