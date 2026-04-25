#!/usr/bin/env node
// ============================================================
//  test-x402.js — Test x402 middleware with a tiny Express server
//  Command: npm run test:x402
// ============================================================

require('dotenv').config();
const express = require('express');
const { x402PaymentRequired } = require('../src/payments/x402Middleware');
const axios = require('axios');

const app  = express();
const PORT = 9999;

// Protected route
app.get('/api/results/:problemId', x402PaymentRequired, (req, res) => {
  res.json({ message: 'You paid! Here are the results.', paid: true });
});

const server = app.listen(PORT, async () => {
  console.log('🧪 Testing x402 middleware...\n');

  // Test 1: No payment → should get 402
  try {
    await axios.get(`http://localhost:${PORT}/api/results/test-1`);
    console.log('   ❌ Test 1 FAILED: Should have returned 402');
  } catch (err) {
    if (err.response?.status === 402) {
      console.log('   ✅ Test 1 PASSED: Got 402 without payment');
      console.log('      Payment instructions:', err.response.data.payment);
    } else {
      console.log('   ❌ Test 1 FAILED: Got', err.response?.status);
    }
  }

  // Test 2: With payment → should get 200
  try {
    const resp = await axios.get(`http://localhost:${PORT}/api/results/test-1`, {
      headers: { 'X-PAYMENT': '0xFAKE_TX_HASH_FOR_TESTING_12345' }
    });
    if (resp.status === 200 && resp.data.paid === true) {
      console.log('   ✅ Test 2 PASSED: Got 200 with payment header');
    } else {
      console.log('   ❌ Test 2 FAILED: Response wrong');
    }
  } catch (err) {
    console.log('   ❌ Test 2 FAILED:', err.message);
  }

  // Test 3: Replay attack → should get 400
  try {
    await axios.get(`http://localhost:${PORT}/api/results/test-1`, {
      headers: { 'X-PAYMENT': '0xFAKE_TX_HASH_FOR_TESTING_12345' }
    });
    console.log('   ❌ Test 3 FAILED: Should have rejected replay');
  } catch (err) {
    if (err.response?.status === 400) {
      console.log('   ✅ Test 3 PASSED: Replay attack rejected');
    } else {
      console.log('   ❌ Test 3 FAILED: Got', err.response?.status);
    }
  }

  console.log('\n🧪 x402 tests complete.');
  server.close();
});