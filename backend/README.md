# 🏦 Proof-of-Thought — Payments Module

**Owner:** Person 3  
**Stack:** Arc L1 + Circle Nanopayments + USDC + x402  
**Goal:** 56 on-chain transactions across 4 demo rounds

## Quick Start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# → Fill in CIRCLE_API_KEY, ENTITY_SECRET, WALLET_SET_ID

# 3. Create wallets
npm run setup
# → Copy printed values into .env

# 4. Fund wallets with testnet USDC (use Arc faucet)

# 5. Test
npm run test:connection   # API works?
npm run test:transfer     # Can send USDC?  ← DAY 1 GATE
npm run test:entry        # Entry fee works?
npm run test:payout       # Payouts work?
npm run test:x402         # x402 works?
npm run test:round        # Full 14-tx round?

# 6. Demo
npm run demo:4rounds      # All 4 rounds = 56 transactions