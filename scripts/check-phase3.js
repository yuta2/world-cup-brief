// Phase 3 self-check: predictions invariants
// Usage: npx tsx scripts/check-phase3.js
const { getAllPredictions } = require('../src/lib/predictions');

const all = getAllPredictions();
let pass = 0, fail = 0;
function t(name, ok) { if (ok) pass++; else { fail++; console.log('  ❌', name); } }

console.log(`\n=== Phase 3: ${all.length} predictions ===\n`);

t('≥78 predictions', all.length >= 78);
t('all have match_id', all.every(p => p.match_id.length > 0));
t('winner ∈ {home,away,draw}', all.every(p => ['home','away','draw'].includes(p.winner)));
t('scoreline 0-9', all.every(p => p.scoreline.home >= 0 && p.scoreline.home <= 9 && p.scoreline.away >= 0 && p.scoreline.away <= 9));
t('prob sum ≈ 1.0', all.every(p => {
  const s = p.agent_implied_probability.home + p.agent_implied_probability.draw + p.agent_implied_probability.away;
  return Math.abs(s - 1.0) <= 0.015;
}));
t('reasoning not empty', all.every(p => p.reasoning.length > 20));

// KO no draw
const { getAllMatches } = require('../src/lib/data');
const matches = getAllMatches();
const koMatches = all.filter((_, i) => matches[i]?.stage !== 'GROUP');
t('KO matches: winner ≠ draw', koMatches.every(p => p.winner !== 'draw'));

t('all have scoreline', all.every(p => p.scoreline && typeof p.scoreline.home === 'number'));

console.log(`\n  Score: ${pass}/${pass+fail}`);
if (fail > 0) process.exit(1);
