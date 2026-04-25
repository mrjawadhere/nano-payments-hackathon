#!/usr/bin/env node
// ============================================================
//  setup-wallets.js — RUN ONCE TO CREATE ALL WALLETS
//  Command: npm run setup
// ============================================================

require('dotenv').config();
const { setupAllWallets } = require('../src/payments/walletManager');

(async () => {
  try {
    if (!process.env.CIRCLE_API_KEY) {
      console.error('❌ CIRCLE_API_KEY not set in .env');
      console.error('   1. Copy .env.example to .env');
      console.error('   2. Fill in your Circle API key');
      process.exit(1);
    }
    if (!process.env.WALLET_SET_ID) {
      console.error('❌ WALLET_SET_ID not set in .env');
      console.error('   Create a wallet set in Circle Console first.');
      process.exit(1);
    }

    await setupAllWallets(12);
    console.log('\n🎉 Setup complete! Now:');
    console.log('   1. Copy the wallet values printed above into .env');
    console.log('   2. Fund wallets with testnet USDC (use faucet)');
    console.log('   3. Run: npm run test:connection');
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    if (err.response?.data) console.error('   API Error:', JSON.stringify(err.response.data, null, 2));
  }
})();