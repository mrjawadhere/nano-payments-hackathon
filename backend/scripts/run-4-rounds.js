#!/usr/bin/env node
// ============================================================
//  run-4-rounds.js — Execute all 4 demo rounds = 56 transactions
//  Command: npm run demo:4rounds
//
//  This is what Person 4 runs during the live demo.
//  Round 4 is run LIVE in front of judges.
// ============================================================

require('dotenv').config();
const { chargeEntryFee }    = require('../src/payments/entryFee');
const { billAIJudgment }    = require('../src/payments/aiBilling');
const { distributePayouts } = require('../src/payments/payoutDistributor');
const { getTransactionCount, getCountByType, getTotalUSDCMoved, sleep } = require('../src/payments/arcClient');
const { loadDemoWallets }   = require('../src/payments/walletManager');

// Sample problem titles for each round
const PROBLEMS = [
  'How can AI reduce food waste in cities?',
  'Design a micro-payment model for online education',
  'How to make remote work more sustainable?',
  'Build a system where great ideas earn real money'   // Round 4 — LIVE
];

async function runOneRound(roundNum, solvers) {
  const problemId = `problem_r${roundNum}_${Date.now()}`;
  const bounty    = 0.10;

  console.log(`\n${'═'.repeat(50)}`);
  console.log(`  ROUND ${roundNum}/4 — "${PROBLEMS[roundNum - 1]}"`);
  console.log(`${'═'.repeat(50)}\n`);

  // 10 entry fees
  for (let i = 0; i < 10; i++) {
    const idx = (roundNum - 1) * 10 + i;
    const solver = solvers[idx % solvers.length];
    try {
      await chargeEntryFee({
        solverWalletId: solver.walletId,
        solverAddress:  solver.address,
        problemId,
        ideaId: `idea_r${roundNum}_${i + 1}`
      });
    } catch (e) { /* logged internally */ }
    await sleep(200);
  }

  // 1 AI billing
  await sleep(300);
  try { await billAIJudgment({ problemId, ideaCount: 10 }); }
  catch (e) { /* logged */ }

  // 3 payouts
  await sleep(300);
  const w = [
    { walletAddress: solvers[0].address, score: 95 - roundNum, ideaId: `idea_r${roundNum}_3`, reasoning: 'Innovative and practical' },
    { walletAddress: solvers[1].address, score: 88 - roundNum, ideaId: `idea_r${roundNum}_7`, reasoning: 'Strong feasibility' },
    { walletAddress: solvers[2].address, score: 80 - roundNum, ideaId: `idea_r${roundNum}_1`, reasoning: 'Well articulated' }
  ];
  try { await distributePayouts({ bountyAmount: bounty, problemId, rankedWinners: w }); }
  catch (e) { /* logged */ }

  console.log(`\n  Round ${roundNum} complete. Txns so far: ${getTransactionCount()}`);
}

(async () => {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   PROOF-OF-THOUGHT — 4-ROUND DEMO RUN       ║');
  console.log('║   Target: 56 on-chain USDC transactions      ║');
  console.log('╚══════════════════════════════════════════════╝');

  const solvers = loadDemoWallets();
  if (solvers.length < 10) {
    console.error(`❌ Need ≥10 demo wallets, found ${solvers.length}`);
    return;
  }

  for (let r = 1; r <= 4; r++) {
    await runOneRound(r, solvers);
    if (r < 4) await sleep(1000);
  }

  // ── FINAL REPORT ──
  const total  = getTransactionCount();
  const byType = getCountByType();
  const usdc   = getTotalUSDCMoved();

  console.log('\n' + '═'.repeat(50));
  console.log('  🎉 DEMO COMPLETE — FINAL REPORT');
  console.log('═'.repeat(50));
  console.log(`  Total transactions:  ${total}  ${total >= 56 ? '✅' : '❌'} (target: 56)`);
  console.log(`  Total USDC moved:    $${usdc.toFixed(6)}`);
  console.log(`  Breakdown:`);
  Object.entries(byType).forEach(([k, v]) => console.log(`    ${k.padEnd(16)} ${v}`));
  console.log('═'.repeat(50));

  if (total >= 56) {
    console.log('\n  🏆 YOU HIT THE TARGET! Ready for live demo.');
  } else {
    console.log(`\n  ⚠️ Short by ${56 - total}. Run one more round.`);
  }
})();