#!/usr/bin/env node
// ============================================================
//  test-connection.js — Verify API key + wallet set work
//  Command: npm run test:connection
//  EXPECTED: "✅ Connection OK"
// ============================================================

require('dotenv').config();
const { http, CONFIG } = require('../src/payments/arcClient');

(async () => {
  console.log('🔗 Testing Circle API connection...\n');
  console.log(`   API Key: ${CONFIG.circleApiKey?.slice(0, 20)}...`);
  console.log(`   Base URL: ${CONFIG.baseUrl}`);
  console.log(`   Blockchain: ${CONFIG.blockchain}`);

  try {
    const resp = await http.get('/v1/w3s/wallets', {
      params: { walletSetId: CONFIG.walletSetId, pageSize: 5 }
    });
    const wallets = resp.data.data?.wallets || [];
    console.log(`\n   ✅ Connection OK! Found ${wallets.length} wallets.`);
    wallets.forEach(w => console.log(`      ${w.id} → ${w.address}`));
  } catch (err) {
    console.error(`\n   ❌ FAILED: ${err.response?.data?.message || err.message}`);
    console.error('   Status:', err.response?.status);
    console.error('\n   FIX:');
    console.error('   • Check CIRCLE_API_KEY is correct (sandbox key)');
    console.error('   • Check WALLET_SET_ID exists');
    console.error('   • Ensure internet connection');
  }
})();