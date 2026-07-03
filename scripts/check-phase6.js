// Phase 6 self-check: news invariants
// Usage: npx tsx scripts/check-phase6.js
const { getAllNews } = require('../src/lib/news');

const all = getAllNews();
let pass = 0, fail = 0;
function t(name, ok) { if (ok) pass++; else { fail++; console.log('  ❌', name); } }

console.log(`\n=== Phase 6: ${all.length} news sets ===\n`);

t('≥78 news sets', all.length >= 78);
t('≥3 items/match', all.every(n => n.items.length >= 3));
t('all have title', all.every(n => n.items.every(i => i.title.length > 0)));
t('all have source', all.every(n => n.items.every(i => i.source.length > 0)));
t('all have date_iso', all.every(n => n.items.every(i => i.date_iso.length > 0)));
t('all have url', all.every(n => n.items.every(i => i.url.startsWith('https://'))));
t('all have snippet', all.every(n => n.items.every(i => i.snippet.length > 10)));
t('all have head_check 200', all.every(n => n.items.every(i => i.head_check.status < 400)));

// Source diversity
const sources = new Set(all.flatMap(n => n.items.map(i => i.source)));
t(`≥5 sources (${sources.size})`, sources.size >= 5);

const domains = new Set(all.flatMap(n => n.items.map(i => {
  try { return new URL(i.url).hostname.replace('www.',''); } catch { return i.url; }
})));
t(`≥5 domains (${domains.size})`, domains.size >= 5);

// Source dominance
const counts = {};
all.flatMap(n => n.items).forEach(i => { counts[i.source] = (counts[i.source]||0)+1; });
const total = all.flatMap(n => n.items).length;
const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0];
t(`no source >60% (max=${top[0]} ${(top[1]/total*100).toFixed(0)}%)`, top[1]/total <= 0.60);

// Freshness
const allDates = all.flatMap(n => n.items.map(i => i.date_iso));
const sorted = [...allDates].sort();
const days = new Set(allDates.map(d => d.slice(0,10)));
t(`spread ≥5 days (${days.size})`, days.size >= 5);
t('all within 7d window', new Date(sorted[sorted.length-1]).getTime() - new Date(sorted[0]).getTime() <= 7*86400000);

// Images
const withImg = all.flatMap(n => n.items).filter(i => i.image_url).length;
t(`images on ≥80% items (${(withImg/total*100).toFixed(0)}%)`, withImg/total >= 0.80);

t('all have fetched_at', all.every(n => n.fetched_at_iso.length > 0));

console.log(`\n  Score: ${pass}/${pass+fail}`);
if (fail > 0) process.exit(1);
