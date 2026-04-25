#!/usr/bin/env node
// ============================================================
//  test-full-round.js — Simulate 1 complete round (14 txns)
//  Command: npm run test:round
//  EXPECTED: 14 new transactions
// ============================================================

require('dotenv').config();
const { chargeEntryFee }    = require('../src/payments/entryFee');
const { billAIJudgment }    = require('../src/payments/aiBilling');
const { distributePayouts } = require('../src/payments/payoutDistributor');
const { getTransactionCount, getCountByType, sleep } = require('../src/payments/arcClient');
const { loadDemoWallets }   = require('../src/payments/walletManager');

(async () => {
  console.log('╔══════════════════════════════════════╗');
  console.log('║      FULL ROUND SIMULATION           ║');
  console.log('║   Expected: 14 transactions          ║');
  console.log('╚══════════════════════════════════════╝\n');

  const startCount = getTransactionCount();
  const solvers    = loadDemoWallets();

  if (solvers.length < 10) {
    console.error(`❌ Need ≥10 demo wallets, found ${solvers.length}. Run: npm run setup`);
    return;
  }

  const problemId = `round_${Date.now()}`;
  const bounty    = 0.10;

  // ── STEP 1: 10 Entry Fees ──
  console.log('STEP 1: Submitting 10 ideas with entry fees...\n');
  let entryOk = 0;
  for (let i = 0; i < 10; i++) {
    try {
      await chargeEntryFee({
        solverWalletId: solvers[i].walletId,
        solverAddress:  solvers[i].address,
        problemId,
        ideaId: `idea_${i + 1}`
      });
      entryOk++;
    } catch (e) {
      console.error(`   ❌ Entry ${i + 1}: ${e.message}`);
    }
    await sleep(250);
  }
  console.log(`\n   Entry fees: ${entryOk}/10\n`);

  // ── STEP 2: AI Billing ──
  console.log('STEP 2: Billing AI judgment...\n');
  try {
    await billAIJudgment({ problemId, ideaCount: 10 });
  } catch (e) {
    console.error(`   ❌ AI billing: ${e.message}`);
  }

  await sleep(300);

  // ── STEP 3: Payouts ──
  console.log('STEP 3: Distributing payouts...\n');
  try {
    await distributePayouts({
      bountyAmount: bounty,
      problemId,
      rankedWinners: [
        { walletAddress: solvers[2].address, score: 94, ideaId: 'idea_3', reasoning: 'Outstanding creativity' },
        { walletAddress: solvers[7].address, score: 87, ideaId: 'idea_8', reasoning: 'Very practical approach' },
        { walletAddress: solvers[0].address, score: 79, ideaId: 'idea_1', reasoning: 'Well structured' }
      ]
    });
  } catch (e) {
    console.error(`   ❌ Payouts: ${e.message}`);
  }

  // ── RESULTS ──
  const newTxns = getTransactionCount() - startCount;
  const byType  = getCountByType();

  console.log('\n╔══════════════════════════════════════╗');
  console.log('║         ROUND RESULTS                ║');
  console.log('╠══════════════════════════════════════╣');
  console.log(`║  New transactions:  ${String(newTxns).padStart(3)}              ║`);
  console.log(`║  Total overall:     ${String(getTransactionCount()).padStart(3)}              ║`);
  console.log(`║  Expected:           14              ║`);
  console.log(`║  Status: ${newTxns >= 14 ? '✅ PASS' : '❌ FAIL'}                       ║`);
  console.log('╠══════════════════════════════════════╣');
  console.log('║  Breakdown:                          ║');
  Object.entries(byType).forEach(([k, v]) => {
    console.log(`║    ${k.padEnd(16)} ${String(v).padStart(3)}               ║`);
  });
  console.log('╚══════════════════════════════════════╝');
})();