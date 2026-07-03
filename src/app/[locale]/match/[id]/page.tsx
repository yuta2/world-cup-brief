import { getMatch, getAllMatches } from "@/lib/data";
import { getPrediction } from "@/lib/predictions";
import LineupsTab from "@/components/LineupsTab";
import AnalysisTab from "@/components/AnalysisTab";
import NewsTab from "@/components/NewsTab";
import OddsTab from "@/components/OddsTab";
import en from "@/../public/locales/en.json";
import es from "@/../public/locales/es.json";
import pt from "@/../public/locales/pt.json";

const LOCALE_MAP: Record<string, typeof en> = { en, es, pt };
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return getAllMatches().map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: { locale: string; id: string } }): Promise<Metadata> {
  const match = getMatch(params.id);
  if (!match) return { title: "Match not found" };

  const title = `${match.home.name} vs ${match.away.name} · ${match.kickoff.slice(0, 10)} · CoderCup`;
  const description = `${match.roundLabel} match: ${match.home.name} vs ${match.away.name} at ${match.venue.stadium}, ${match.venue.city}. AI-powered prediction.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      url: `/match/${match.id}`,
    },
    alternates: {
      canonical: `/match/${match.id}`,
    },
  };
}

function ProbBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="text-xs text-slate-400 w-10 text-right">{label}</span>
      <div className="flex-1 h-3 bg-slate-700/40 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <span className="text-xs text-slate-300 w-10">{pct}%</span>
    </div>
  );
}

export default function MatchPage({ params }: { params: { locale: string; id: string } }) {
  const match = getMatch(params.id);
  if (!match) notFound();
  const pred = getPrediction(params.id);
  const t = LOCALE_MAP[params.locale] ?? en;
  const isKO = match.stage !== "GROUP";

  return (
    <main className="min-h-screen bg-[#0A1428] text-white">
      <header className="border-b border-slate-700/30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
            ← Back to bracket
          </Link>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
            <time dateTime={match.kickoff}>
              {new Date(match.kickoff).toLocaleDateString("en-US", {
                weekday: "short", day: "numeric", month: "short", year: "numeric",
              })}
              {" · "}
              {new Date(match.kickoff).toLocaleTimeString("en-US", {
                hour: "2-digit", minute: "2-digit", timeZone: "UTC",
              })}{" "}
              UTC
            </time>
          </span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 text-[10px] font-mono uppercase tracking-widest rounded-full border border-slate-600/50 bg-slate-800/50 text-slate-400 mb-4">
            {match.roundLabel}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            {match.home.name} vs {match.away.name}
          </h1>
          <p className="text-slate-400">
            {match.venue.stadium} · {match.venue.city}
          </p>
        </div>

        <div className="flex items-center justify-center gap-8 md:gap-16 mb-8">
          <div className="text-center">
            <Image
              src={`https://flagcdn.com/w80/${match.home.code.toLowerCase()}.png`}
              alt={`${match.home.name} flag`}
              className="w-20 h-14 object-cover rounded-md mx-auto mb-2 border border-slate-700/50"
              width={80} height={56}
            />
            <div className="text-xl font-bold">{match.home.name}</div>
            <div className="text-xs text-slate-400 mt-1">FIFA #{match.home.fifa_rank}</div>
          </div>
          <div className="text-4xl font-extralight text-slate-500">VS</div>
          <div className="text-center">
            <Image
              src={`https://flagcdn.com/w80/${match.away.code.toLowerCase()}.png`}
              alt={`${match.away.name} flag`}
              className="w-20 h-14 object-cover rounded-md mx-auto mb-2 border border-slate-700/50"
              width={80} height={56}
            />
            <div className="text-xl font-bold">{match.away.name}</div>
            <div className="text-xs text-slate-400 mt-1">FIFA #{match.away.fifa_rank}</div>
          </div>
        </div>

        {/* Prediction Block */}
        {pred && (
          <section aria-label="Match prediction" className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6 mb-8">
            <h2 className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-4">
              AI Prediction
            </h2>
            <div className="text-center mb-6">
              {isKO ? (
                <div>
                  <div className="text-sm text-slate-400 mb-1">Predicted Winner</div>
                  <div className="text-2xl font-bold text-emerald-400">
                    {pred.winner === "home" ? match.home.name : pred.winner === "away" ? match.away.name : "Draw"}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-sm text-slate-400 mb-1">Predicted Outcome</div>
                  <div className="text-2xl font-bold text-emerald-400">
                    {pred.winner === "draw" ? "Draw" : pred.winner === "home" ? match.home.name : match.away.name}
                  </div>
                </div>
              )}
              <div className="text-6xl font-extralight mt-4 tracking-tighter">
                <span>{pred.scoreline.home}</span>
                <span className="text-slate-600 mx-3">–</span>
                <span>{pred.scoreline.away}</span>
              </div>
            </div>
            <div className="max-w-xs mx-auto mb-4">
              <ProbBar label={match.home.code} pct={Math.round(pred.agent_implied_probability.home * 100)} color="bg-emerald-400" />
              <ProbBar label="Draw" pct={Math.round(pred.agent_implied_probability.draw * 100)} color="bg-slate-500" />
              <ProbBar label={match.away.code} pct={Math.round(pred.agent_implied_probability.away * 100)} color="bg-orange-400" />
            </div>
            <p className="text-sm text-slate-400 leading-relaxed text-center max-w-lg mx-auto">
              {pred.reasoning}
            </p>
          </section>
        )}

        <nav role="tablist" className="flex gap-1 border-b border-slate-700/30 mb-6">
          {["predictions", "lineups", "analysis", "news", "odds"].map((tab) => (
            <button key={tab} role="tab" className="px-4 py-2 text-sm text-slate-500 border-b-2 border-transparent hover:text-slate-300 transition-colors">
              {(t.tabs as Record<string,string>)[tab]}
            </button>
          ))}
        </nav>

        {/* Tab */}
        <section className="rounded-xl border border-slate-700/30 bg-slate-800/20 p-6 mb-8">
          <LineupsTab matchId={params.id} />
        </section>

        {/* Tab */}
        <section className="rounded-xl border border-slate-700/30 bg-slate-800/20 p-6 mb-8">
          <AnalysisTab matchId={params.id} />
        </section>

        {/* Tab */}
        <section className="rounded-xl border border-slate-700/30 bg-slate-800/20 p-6 mb-8">
          <NewsTab matchId={params.id} />
        </section>

        {/* Tab */}
        <section className="rounded-xl border border-slate-700/30 bg-slate-800/20 p-6 mb-8">
          <OddsTab matchId={params.id} />
        </section>

        <div className="rounded-xl border border-slate-700/30 bg-slate-800/20 p-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider">{t.kickoff}</span>
              <div className="text-white mt-0.5">
                <time dateTime={match.kickoff}>
                  {new Date(match.kickoff).toLocaleDateString(params.locale === "pt" ? "pt-BR" : params.locale === "es" ? "es-ES" : "en-US", {
                    weekday: "long", day: "numeric", month: "long", year: "numeric",
                  })}
                  {" · "}
                  {new Date(match.kickoff).toLocaleTimeString("en-US", {
                    hour: "2-digit", minute: "2-digit", timeZone: "UTC",
                  })}{" "}
                  UTC
                </time>
              </div>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider">{t.venue}</span>
              <div className="text-white mt-0.5">{match.venue.stadium}</div>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider">City</span>
              <div className="text-white mt-0.5">{match.venue.city}</div>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase tracking-wider">Round</span>
              <div className="text-white mt-0.5">{match.roundLabel}</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
