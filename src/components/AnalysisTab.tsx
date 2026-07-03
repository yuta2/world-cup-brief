"use client";
import { useState, useEffect } from "react";
import type { MatchAnalysis } from "@/lib/analysis";

function RefLink({ id, onClick }: { id: number; onClick: (id: number) => void }) {
  return (
    <sup>
      <a
        href={`#ref-${id}`}
        onClick={(e) => { e.preventDefault(); onClick(id); }}
        className="text-emerald-400 hover:text-emerald-300 no-underline font-mono text-xs"
      >
        [{id}]
      </a>
    </sup>
  );
}

export default function AnalysisTab({ matchId }: { matchId: string }) {
  const [data, setData] = useState<MatchAnalysis | null>(null);
  const [activeRef, setActiveRef] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/analysis/${matchId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, [matchId]);

  useEffect(() => {
    if (activeRef !== null) {
      const el = document.getElementById(`ref-${activeRef}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeRef]);

  if (!data) return <div className="text-slate-500 text-sm p-4">Loading analysis...</div>;

  // Render paragraph text, converting [1], [2], etc. to clickable <RefLink> components
  function renderParagraph(text: string, refIds: number[]) {
    // Split by citation spans: [1], [2], etc.
    const parts = text.split(/(\[\d+\])/g);
    return parts.map((part, i) => {
      const m = part.match(/^\[(\d+)\]$/);
      if (m) {
        const rid = parseInt(m[1]);
        const isValid = refIds.includes(rid);
        return isValid ? <RefLink key={i} id={rid} onClick={() => setActiveRef(rid)} /> : <span key={i}>{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  }

  return (
    <div role="tabpanel" aria-label="Tactical Analysis" className="analysis-tab">
      <div className="space-y-6">
        {data.paragraphs.map((p, i) => (
          <p key={i} className="text-slate-300 leading-relaxed text-sm" style={{ minHeight: "3em" }}>
            {renderParagraph(p.text, p.ref_ids)}
          </p>
        ))}
      </div>

      {/* References panel */}
      <section className="mt-8 pt-6 border-t border-slate-700/30" aria-label="References">
        <h3 className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4">References</h3>
        <ol className="space-y-3">
          {data.references.map((ref) => (
            <li key={ref.id} id={`ref-${ref.id}`} className={`text-xs p-2 rounded transition-colors ${activeRef === ref.id ? "bg-emerald-500/10 border border-emerald-500/20" : ""}`}>
              <span className="font-mono text-emerald-400 mr-2">[{ref.id}]</span>
              <span className="text-slate-300 font-medium">{ref.title}</span>
              <span className="text-slate-500 mx-1">·</span>
              <span className="text-slate-500">{ref.source_name}</span>
              <span className="text-slate-500 mx-1">·</span>
              <time className="text-slate-600" dateTime={ref.date_iso}>{ref.date_iso.slice(0, 10)}</time>
              <span className="text-slate-500 mx-1">·</span>
              <span className="text-slate-600 uppercase text-[10px] tracking-wider">{ref.kind}</span>
              <br />
              <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-400 transition-colors break-all">
                {ref.url}
              </a>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
