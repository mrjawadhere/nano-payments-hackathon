#!/usr/bin/env node
require('dotenv').config();
const { chargeEntryFee }  = require('../src/payments/entryFee');
const { loadDemoWallets } = require('../src/payments/walletManager');

(async () => {
  console.log('📝 Testing entry fee charge...\n');

  const solvers = loadDemoWallets();
  if (!solvers.length) {
    console.error('❌ No demo wallets. Run: npm run setup');
    return;
  }

  try {
    const result = await chargeEntryFee({
      solverWalletId: solvers[0].walletId,
      solverAddress:  solvers[0].address,
      problemId:      'test-problem-1',
      ideaId:         'test-idea-1'
    });

    console.log('\n✅ Entry fee charged!');
    console.log(`   Amount:  $${result.amount} USDC`);
    console.log(`   TX Hash: ${result.txHash}`);
    console.log(`   Explorer: ${result.explorerLink}`);
    console.log('\n   → Next: npm run test:payout');
  } catch (err) {
    console.error('❌ Failed:', err.message);
    console.error('   Is the solver wallet funded with testnet USDC?');
  }
})();