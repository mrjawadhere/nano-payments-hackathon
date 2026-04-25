#!/usr/bin/env node
// ============================================================
//  test-transfer.js — Make ONE real USDC transfer
//  Command: npm run test:transfer
//  EXPECTED: Transaction hash + explorer link printed
//
//  ⭐ THIS IS YOUR DAY 1 GATE.
//     If this works, everything else is variations of this call.
//     If this fails, STOP and fix before doing anything else.
// ============================================================

require('dotenv').config();
const { transfer, CONFIG, getTransactionCount, getWalletBalance } = require('../src/payments/arcClient');

(async () => {
  console.log('💸 Making test transfer: $0.001 USDC\n');
  console.log(`   From: Platform (${CONFIG.platformWalletId?.slice(0, 8)}...)`);
  console.log(`   To:   AI Budget (${CONFIG.aiBudgetWalletAddress?.slice(0, 12)}...)`);

  // Check balance first
  const balance = await getWalletBalance(CONFIG.platformWalletId);
  console.log(`   Balance: ${balance} USDC`);

  if (balance <= 0) {
    console.error('\n   ❌ Platform wallet has no USDC!');
    console.error('   → Fund it via Arc testnet faucet');
    console.error('   → Then re-run this test');
    return;
  }

  try {
    const tx = await transfer({
      fromWalletId: CONFIG.platformWalletId,
      toAddress:    CONFIG.aiBudgetWalletAddress,
      amount:       0.001,
      eventType:    'ENTRY_FEE',
      memo:         'Test transfer — safe to ignore'
    });

    console.log('\n   ═══════════════════════════════════');
    console.log('   ✅ TRANSFER SUCCESSFUL!');
    console.log('   ═══════════════════════════════════');
    console.log(`   TX Hash:  ${tx.txHash}`);
    console.log(`   Explorer: ${tx.explorerLink}`);
    console.log(`   Amount:   $${tx.amount} USDC`);
    console.log(`   Status:   ${tx.status}`);
    console.log(`   Log size: ${getTransactionCount()}`);
    console.log('\n   🎉 Your payment system is working!');
    console.log('   → Next: npm run test:entry');
  } catch (err) {
    console.error('\n   ❌ TRANSFER FAILED:', err.message);
    console.error('\n   COMMON FIXES:');
    console.error('   1. Fund platform wallet via testnet faucet');
    console.error('   2. Check USDC_TOKEN_ID is correct (GET /v1/w3s/tokens)');
    console.error('   3. Check wallet IDs are UUIDs not addresses');
    console.error('   4. Check entity secret is correct');
  }
})();