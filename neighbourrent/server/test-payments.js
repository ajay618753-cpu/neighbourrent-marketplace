/**
 * NeighbourRent 3.0 - Automated Payment Gateway Test Suite
 * Tests Razorpay Orders API, Server-Side HMAC Verification, Webhook Idempotency,
 * Tamper Prevention, Refunds, and Route Marketplace Architecture.
 *
 * Run via: node server/test-payments.js
 */

import crypto from 'crypto';
import { paymentService } from './paymentService.js';
import { paymentConfig } from './paymentConfig.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  \x1b[32m✔ PASS:\x1b[0m ${message}`);
    passed++;
  } else {
    console.error(`  \x1b[31m✖ FAIL:\x1b[0m ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n======================================================================');
  console.log(' NEIGHBOURRENT 3.0 - AUTOMATED PAYMENT GATEWAY TEST SUITE');
  console.log(' Gateway: Razorpay | Mode: TEST | Architecture: Server-Side HMAC');
  console.log('======================================================================\n');

  // Test 1: Configuration Integrity
  console.log('[1/10] Testing Payment Gateway Configuration:');
  const publicConfig = paymentConfig.getPublicConfig();
  assert(publicConfig.provider === 'razorpay', 'Provider is Razorpay');
  assert(publicConfig.currency === 'INR', 'Currency is Indian Rupees (INR)');
  assert(publicConfig.bookingFee === 19, 'Booking facilitation fee is ₹19');
  assert(publicConfig.equipmentCommissionRate === 0.08, 'Equipment commission rate is 8%');
  assert(publicConfig.serviceCommissionRate === 0.10, 'Service commission rate is 10%');

  // Test 2: Equipment Rental Order Creation
  console.log('\n[2/10] Testing Equipment Rental Order Creation:');
  const eqOrder = await paymentService.createOrder({
    bookingId: 'test-eq-bk-101',
    bookingType: 'equipment',
    baseAmount: 1200,
    securityDeposit: 1500,
    clientAmount: 2719, // 1200 + 1500 + 19
    customerInfo: { id: 'usr-1', name: 'Priya Sharma', email: 'priya@test.com' },
    recipientInfo: { id: 'own-1', name: 'Rajesh Patel' },
    title: 'Sony Alpha A7 III Camera',
  });
  assert(eqOrder.orderId.startsWith('order_'), `Order ID generated: ${eqOrder.orderId}`);
  assert(eqOrder.amount === 271900, `Amount in paise matches: ${eqOrder.amount} (₹2,719.00)`);
  assert(eqOrder.breakdown.securityDeposit === 1500, 'Security deposit ₹1,500 properly segregated');
  assert(eqOrder.breakdown.platformFee === 19, 'Platform fee ₹19 added');

  // Test 3: Price Tampering Detection & Rejection
  console.log('\n[3/10] Testing Price Tamper Prevention:');
  let tamperCaught = false;
  try {
    await paymentService.createOrder({
      bookingId: 'test-tamper-1',
      bookingType: 'equipment',
      baseAmount: 1200,
      securityDeposit: 1500,
      clientAmount: 500, // Maliciously altered client amount!
      customerInfo: { id: 'usr-hacker', name: 'Hacker' },
    });
  } catch (err) {
    tamperCaught = true;
    assert(err.message.includes('Price tampering rejected'), 'Tampered price blocked with security error');
  }
  assert(tamperCaught, 'Server successfully caught client price manipulation');

  // Test 4: Local Service Booking Order Creation
  console.log('\n[4/10] Testing Local Service Booking Order Creation:');
  const srvOrder = await paymentService.createOrder({
    bookingId: 'test-srv-bk-201',
    bookingType: 'service',
    baseAmount: 500,
    securityDeposit: 0,
    clientAmount: 519, // 500 + 19
    customerInfo: { id: 'usr-2', name: 'Aakash Verma' },
    recipientInfo: { id: 'srv-1', name: 'Sunita Sen' },
    title: 'Full House Deep Cleaning',
  });
  assert(srvOrder.orderId.startsWith('order_'), `Service Order ID generated: ${srvOrder.orderId}`);
  assert(srvOrder.amount === 51900, `Service amount in paise matches: ${srvOrder.amount} (₹519.00)`);
  assert(srvOrder.breakdown.commissionRate === 0.10, 'Service commission calculated at 10%');
  assert(srvOrder.breakdown.providerEarnings === 450, 'Provider net earnings calculated correctly (₹450)');

  // Test 5: Valid Server-Side Payment Signature Verification
  console.log('\n[5/10] Testing Server-Side Payment Signature Verification (HMAC SHA-256):');
  const validPaymentId = `pay_test_${Date.now()}`;
  const validSignature = crypto
    .createHmac('sha256', paymentConfig.keySecret)
    .update(`${eqOrder.orderId}|${validPaymentId}`)
    .digest('hex');

  const verifyResult = await paymentService.verifyPayment({
    razorpay_order_id: eqOrder.orderId,
    razorpay_payment_id: validPaymentId,
    razorpay_signature: validSignature,
    bookingId: 'test-eq-bk-101',
    bookingType: 'equipment',
    paymentMethod: 'UPI',
  });
  assert(verifyResult.success === true, 'Payment successfully verified by server');
  assert(verifyResult.status === 'captured', 'Transaction status set to captured');
  assert(verifyResult.paymentId === validPaymentId, 'Payment ID accurately recorded');

  // Test 6: Forged Signature Rejection
  console.log('\n[6/10] Testing Forged Signature Rejection:');
  let forgedCaught = false;
  try {
    await paymentService.verifyPayment({
      razorpay_order_id: eqOrder.orderId,
      razorpay_payment_id: 'pay_test_fake_hacked',
      razorpay_signature: 'deadbeef0123456789abcdef0123456789abcdef0123456789abcdef01234567',
      bookingId: 'test-eq-bk-101',
      bookingType: 'equipment',
    });
  } catch (err) {
    forgedCaught = true;
    assert(err.message.includes('signature mismatch'), 'Forged signature rejected with cryptographic mismatch alert');
  }
  assert(forgedCaught, 'Server protected against fraudulent checkout bypass');

  // Test 7: Webhook Signature & Idempotency Handling
  console.log('\n[7/10] Testing Webhook Verification & Idempotency:');
  const webhookPayload = JSON.stringify({
    entity: 'event',
    account_id: 'acc_demo',
    event: 'payment.captured',
    contains: ['payment'],
    payload: {
      payment: {
        entity: {
          id: validPaymentId,
          order_id: eqOrder.orderId,
          amount: 271900,
          status: 'captured',
          method: 'upi',
        },
      },
    },
  });

  const webhookSignature = crypto
    .createHmac('sha256', paymentConfig.webhookSecret)
    .update(webhookPayload)
    .digest('hex');

  const webhookEventId = `evt_test_${Date.now()}`;
  const firstWebhook = await paymentService.handleWebhook(webhookPayload, webhookSignature, webhookEventId);
  assert(firstWebhook.status === 'ok' && firstWebhook.idempotent === false, 'First webhook delivery processed');

  // Re-deliver duplicate webhook with identical eventId
  const duplicateWebhook = await paymentService.handleWebhook(webhookPayload, webhookSignature, webhookEventId);
  assert(duplicateWebhook.idempotent === true, 'Duplicate webhook identified and skipped (Idempotency verified)');

  // Test 8: Refund API & Security Deposit Release
  console.log('\n[8/10] Testing Refund API & Deposit Release:');
  const refundResult = await paymentService.processRefund({
    paymentId: validPaymentId,
    amount: 1500, // release security deposit of ₹1,500
    reason: 'Mutual return inspection completed with zero damage. 100% deposit refunded.',
  });
  assert(refundResult.success === true, 'Refund processed successfully');
  assert(refundResult.amount === 1500, 'Refunded amount matches security deposit (₹1,500)');
  assert(refundResult.refundId.startsWith('rfnd_'), `Refund ID generated: ${refundResult.refundId}`);

  // Test 9: Financial Ledger & Analytics Reporting
  console.log('\n[9/10] Testing Financial Ledger & Stats Calculation:');
  const stats = paymentService.getStats();
  assert(stats.successfulPaymentsCount >= 1, `Successful payments recorded: ${stats.successfulPaymentsCount}`);
  assert(stats.totalDepositsEscrow >= 1500, `Non-revenue escrow tracked: ₹${stats.totalDepositsEscrow}`);
  assert(stats.totalRefunds >= 1500, `Total refunds tracked: ₹${stats.totalRefunds}`);

  const csv = paymentService.exportCsv();
  assert(csv.includes('Transaction ID') && csv.includes('Security Deposit (₹)'), 'CSV report exported with complete financial headers');

  // Test 10: Razorpay Route Marketplace Eligibility Report
  console.log('\n[10/10] Testing Razorpay Route Marketplace Architecture:');
  const routeReport = paymentService.getRouteEligibilityReport();
  assert(routeReport.isEligible === true, 'Platform is structurally eligible for Route integration');
  assert(routeReport.supportedFeatures.transfers === false, 'Seller transfers safely disabled pending underwriting approval');
  assert(routeReport.requiredDocuments.length >= 4, 'Full list of required merchant documents specified');

  console.log('\n======================================================================');
  console.log(` TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('\x1b[32mAll 10 payment test suites passed with 100% integrity!\x1b[0m\n');
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
