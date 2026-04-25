#!/usr/bin/env node
require('dotenv').config();
const { distributePayouts } = require('../src/payments/payoutDistributor');
const { loadDemoWallets }   = require('../src/payments/walletManager');

(async () => {
  console.log('🏆 Testing payout distribution...\n');

  const solvers = loadDemoWallets();
  if (solvers.length < 3) {
    console.error('❌ Need ≥3 demo wallets. Run: npm run setup');
    return;
  }

  try {
    const result = await distributePayouts({
      bountyAmount: 0.10,
      problemId: 'test-problem-1',
      rankedWinners: [
        { walletAddress: solvers[0].address, score: 92, ideaId: 'idea-3', reasoning: 'Excellent originality' },
        { walletAddress: solvers[1].address, score: 85, ideaId: 'idea-7', reasoning: 'Strong feasibility' },
        { walletAddress: solvers[2].address, score: 78, ideaId: 'idea-1', reasoning: 'Clear structure' }
      ]
    });

    console.log('\n✅ Payouts distributed!');
    result.payouts.forEach(p => {
      console.log(`   #${p.rank}: $${p.amount} USDC → ${p.wallet?.slice(0, 12)}... [${p.status}]`);
    });
    console.log(`\n   Total paid: $${result.totalPaid.toFixed(6)} USDC`);
  } catch (err) {
    console.error('❌ Failed:', err.message);
  }
})();