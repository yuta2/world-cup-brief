#!/usr/bin/env -S npx tsx
/**
 * check-phase7.js — Phase 7 (Betting Odds) self-check
 * Usage: cd ~/pi/.scratch/world-cup-brief && npx tsx scripts/check-phase7.js
 */

import { getAllOdds } from "../src/lib/odds";

let score = 0, count = 0;
const issues: string[] = [];
const odds = getAllOdds();

// Data invariants
count++; score += odds.length === 104 ? 1 : (issues.push(`Expected 104, got ${odds.length}`), 0);

const bookCounts = odds.map(o => o.books.length);
count++; score += Math.min(...bookCounts) >= 3 ? 1 : (issues.push(`Min books < 3: ${Math.min(...bookCounts)}`), 0);

let devigFail = 0, vigFail = 0, consensusFail = 0;
for (const od of odds) {
  for (const b of od.books) {
    const dv = b.devigged.home + b.devigged.draw + b.devigged.away;
    if (Math.abs(dv - 1) > 0.002) devigFail++;
    const v = b.implied.home + b.implied.draw + b.implied.away;
    if (v < 1.02) vigFail++;
  }
  const cs = od.consensus.home + od.consensus.draw + od.consensus.away;
  if (Math.abs(cs - 1) > 0.002) consensusFail++;
}
count++; score += devigFail === 0 ? 1 : (issues.push(`De-vig failures: ${devigFail}`), 0);
count++; score += vigFail === 0 ? 1 : (issues.push(`Vig < 1.02: ${vigFail}`), 0);
count++; score += consensusFail === 0 ? 1 : (issues.push(`Consensus sum failures: ${consensusFail}`), 0);

// Stale badges
const staleCount = odds.filter(o => o.staleness.is_stale).length;
count++; score += staleCount > 0 ? 1 : (issues.push("No stale matches"), 0);
count++; score += staleCount < 104 ? 1 : (issues.push("All 104 stale"), 0);

// Book allowlist
const allBooks = new Set(odds.flatMap(o => o.books.map(b => b.name)));
const allowed = ["Pinnacle","Bet365","DraftKings","FanDuel","Betfair Exchange","William Hill","Stake","Caesars","BetMGM","Unibet"];
const badBooks = Array.from(allBooks).filter(b => !allowed.includes(b));
count++; score += badBooks.length === 0 ? 1 : (issues.push(`Bad books: ${badBooks}`), 0);

// Agent implied matches phase 3
let agentMismatch = 0;
for (const od of odds) {
  const a = od.agent_implied;
  if (!a || a.home === undefined) agentMismatch++;
}
count++; score += agentMismatch === 0 ? 1 : (issues.push(`Agent implied missing: ${agentMismatch}`), 0);

console.log(`\n=== Phase 7: ${odds.length} odds sets ===\n`);
if (issues.length > 0) {
  console.log("❌ Issues:");
  for (const i of issues) console.log(`  ${i}`);
}
console.log(`\n  Score: ${score}/${count} (${Math.round(score/count*100)}%)`);
process.exit(score === count ? 0 : 1);
