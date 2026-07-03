// Phase 4 self-check: lineups invariants
// Usage: npx tsx scripts/check-phase4.js
const { getAllLineups } = require('../src/lib/lineups');

const all = getAllLineups();
let pass = 0, fail = 0;
function t(name, ok) { if (ok) pass++; else { fail++; console.log('  ❌', name); } }

console.log(`\n=== Phase 4: ${all.length} lineups ===\n`);

t('≥78 lineups', all.length >= 78);
t('11+11 starters', all.every(l => l.home.starting_xi.length === 11 && l.away.starting_xi.length === 11));
t('positions ∈ {GK,DEF,MID,FWD}', all.every(l => {
  const valid = (p) => ['GK','DEF','MID','FWD'].includes(p.position);
  return [...l.home.starting_xi, ...l.away.starting_xi, ...l.home.bench, ...l.away.bench].every(valid);
}));
t('numbers 1-99', all.every(l => {
  return [...l.home.starting_xi, ...l.away.starting_xi].every(p => p.number >= 1 && p.number <= 99);
}));
t('formation digits sum to 10', all.every(l => {
  const sum = (f) => f.split('-').reduce((a,b) => a + Number(b), 0);
  return sum(l.home.formation) === 10 && sum(l.away.formation) === 10;
}));
t('formation regex match', all.every(l => /^\d-\d(-\d)?-\d?$/.test(l.home.formation)));
t('bench ≤ 7', all.every(l => l.home.bench.length >= 0 && l.home.bench.length <= 7 && l.away.bench.length >= 0 && l.away.bench.length <= 7));
t('injuries ≥50% coverage', all.filter(l => l.home.injuries.length + l.away.injuries.length > 0).length >= all.length * 0.5);
t('severity valid', all.every(l => {
  const valid = ['out','doubtful','suspended','returning'];
  return [...l.home.injuries, ...l.away.injuries].every(i => valid.includes(i.severity));
}));
t('all have fetched_at', all.every(l => l.fetched_at_iso.length > 0));

// Formations diversity
const forms = new Set(all.flatMap(l => [l.home.formation, l.away.formation]));
t(`≥3 formations (${forms.size})`, forms.size >= 3);

console.log(`\n  Score: ${pass}/${pass+fail}`);
if (fail > 0) process.exit(1);
