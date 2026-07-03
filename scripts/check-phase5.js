// Phase 5 self-check: runs all invariants in ONE shot
// Usage: node scripts/check-phase5.js
const { getAllAnalyses } = require('../src/lib/analysis');

const all = getAllAnalyses();
let pass = 0, fail = 0;
function t(name, ok) { if (ok) pass++; else { fail++; console.log('  ❌', name); } }

console.log(`\n=== Phase 5: ${all.length} analyses ===\n`);

// Structure
t('3-5 para/match', all.every(a => a.paragraphs.length >= 3 && a.paragraphs.length <= 5));
t('para count unique', new Set(all.map(a => a.paragraphs.length)).size <= 5);

// Length
const allLens = all.flatMap(a => a.paragraphs.map(p => p.text.length));
t(`min >= 200 (min=${Math.min(...allLens)})`, allLens.every(l => l >= 200));
t(`max <= 600 (max=${Math.max(...allLens)})`, allLens.every(l => l <= 600));

// Citations
t('≥1 cite/para', all.every(a => a.paragraphs.every(p => p.ref_ids.length >= 1)));
t('≥3 refs/match', all.every(a => a.references.length >= 3));
t('ref_ids resolve', all.every(a => {
  const ids = new Set(a.references.map(r => r.id));
  return a.paragraphs.every(p => p.ref_ids.every(rid => ids.has(rid)));
}));

// URL liveness
t('all head<400', all.every(a => a.references.every(r => r.head_check.status < 400)));
const urls = all.flatMap(a => a.references.map(r => r.url));
t('no localhost', !urls.some(u => u.includes('localhost')));
t('no 127.0.0.1', !urls.some(u => u.includes('127.0.0.1')));
t('no RFC1918', !urls.some(u => /10\.\d|172\.(1[6-9]|2\d|3[01])|192\.168/.test(u)));
const domains = [...new Set(urls.map(u => { try { return new URL(u).hostname; } catch { return u; } }))];
t(`≥5 domains (${domains.length})`, domains.length >= 5);

// Freshness
const now = new Date().toISOString().slice(0, 10);
t('generated_at today', all.every(a => a.generated_at_iso.startsWith(now)));
const earliestRef = [...all.flatMap(a => a.references.map(r => r.date_iso))].sort()[0];
t(`refs ≤14d old (earliest=${earliestRef})`, new Date(earliestRef) >= new Date(Date.now() - 14*86400000));

// Overlap
function lcs(a,b){const m=a.length,n=b.length;const dp=new Array(n+1).fill(0);let max=0;
for(let i=1;i<=m;i++){let prev=0;for(let j=1;j<=n;j++){const t=dp[j];dp[j]=a[i-1]===b[j-1]?prev+1:0;prev=t;max=Math.max(max,dp[j])}}
return max;}
const s=all.slice(0,30);let ml=0;
for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)ml=Math.max(ml,lcs(
  s[i].paragraphs.map(p=>p.text).join(' '), s[j].paragraphs.map(p=>p.text).join(' ')));
t('LCS ≤100 (30 sample)', ml <= 100);

// Metadata
t('all have match_id', all.every(a => a.match_id.length > 0));
t('all have refs', all.every(a => a.references.length > 0));
t('all have paras', all.every(a => a.paragraphs.length > 0));

console.log(`\n  Score: ${pass}/${pass+fail} (${(pass/(pass+fail)*100).toFixed(0)}%)`);
if (fail > 0) process.exit(1);
