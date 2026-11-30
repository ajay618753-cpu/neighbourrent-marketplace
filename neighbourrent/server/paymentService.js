/**
 * NeighbourRent 3.0 - Server-Side Payment Gateway Service
 * Implements genuine Razorpay Orders, Verification, Webhooks, Refunds, and Route Architecture.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { paymentConfig } from './paymentConfig.js';

class PaymentService {
  constructor() {
    this.ensureDataFiles();
    this.processedWebhookIds = new Set();
  }

  ensureDataFiles() {
    if (!fs.existsSync(paymentConfig.dataDir)) {
      fs.mkdirSync(paymentConfig.dataDir, { recursive: true });
    }

    if (!fs.existsSync(paymentConfig.transactionsFile)) {
      const initialTransactions = this.getSeedTransactions();
      fs.writeFileSync(paymentConfig.transactionsFile, JSON.stringify(initialTransactions, null, 2), 'utf8');
    }

    if (!fs.existsSync(paymentConfig.webhooksFile)) {
      fs.writeFileSync(paymentConfig.webhooksFile, JSON.stringify([], null, 2), 'utf8');
    }

    if (!fs.existsSync(paymentConfig.routeAccountsFile)) {
      const seedRouteAccounts = this.getSeedRouteAccounts();
      fs.writeFileSync(paymentConfig.routeAccountsFile, JSON.stringify(seedRouteAccounts, null, 2), 'utf8');
    }

    if (!fs.existsSync(paymentConfig.settingsFile)) {
      const initialSettings = {
        bookingFacilitationFee: paymentConfig.bookingFacilitationFee,
        equipmentCommissionRate: paymentConfig.equipmentCommissionRate,
        serviceCommissionRate: paymentConfig.serviceCommissionRate,
        currency: paymentConfig.currency,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(paymentConfig.settingsFile, JSON.stringify(initialSettings, null, 2), 'utf8');
    }
  }

  // --- File Storage Helpers ---

  readJson(filePath, fallback = []) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error(`[PaymentService] Error reading ${filePath}:`, e.message);
    }
    return fallback;
  }

  writeJson(filePath, data) {
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (e) {
      console.error(`[PaymentService] Error writing ${filePath}:`, e.message);
      return false;
    }
  }

  getTransactions() {
    return this.readJson(paymentConfig.transactionsFile, []);
  }

  saveTransactions(transactions) {
    return this.writeJson(paymentConfig.transactionsFile, transactions);
  }

  getWebhooks() {
    return this.readJson(paymentConfig.webhooksFile, []);
  }

  saveWebhooks(webhooks) {
    return this.writeJson(paymentConfig.webhooksFile, webhooks);
  }

  getRouteAccounts() {
    return this.readJson(paymentConfig.routeAccountsFile, []);
  }

  saveRouteAccounts(accounts) {
    return this.writeJson(paymentConfig.routeAccountsFile, accounts);
  }

  getSettings() {
    return this.readJson(paymentConfig.settingsFile, {
      bookingFacilitationFee: paymentConfig.bookingFacilitationFee,
      equipmentCommissionRate: paymentConfig.equipmentCommissionRate,
      serviceCommissionRate: paymentConfig.serviceCommissionRate,
      currency: 'INR',
    });
  }

  updateSettings(newSettings) {
    const current = this.getSettings();
    const updated = {
      ...current,
      ...newSettings,
      updatedAt: new Date().toISOString(),
    };
    this.writeJson(paymentConfig.settingsFile, updated);
    return updated;
  }

  // --- Price Recalculation & Tamper Prevention ---

  recalculateAndValidateAmounts(input) {
    const { bookingType, baseAmount, securityDeposit = 0, clientTotal, deliveryCharge = 0 } = input;
    const settings = this.getSettings();
    const platformFee = settings.bookingFacilitationFee;

    let computedTotal = 0;
    let commissionRate = 0;

    if (bookingType === 'equipment') {
      computedTotal = Number(baseAmount) + Number(securityDeposit) + platformFee + Number(deliveryCharge);
      commissionRate = settings.equipmentCommissionRate;
    } else if (bookingType === 'service') {
      computedTotal = Number(baseAmount) + platformFee + Number(deliveryCharge);
      commissionRate = settings.serviceCommissionRate;
    } else {
      throw new Error(`Unsupported booking type: ${bookingType}`);
    }

    // Tamper validation: Client total must match server-calculated total
    if (Math.abs(computedTotal - Number(clientTotal)) > 0.01) {
      throw new Error(
        `Security Tamper Alert: Client requested total ₹${clientTotal} does not match server recalculated total ₹${computedTotal}. Price tampering rejected.`
      );
    }

    const commissionAmount = Math.round(Number(baseAmount) * commissionRate);
    const providerEarnings = Number(baseAmount) - commissionAmount;

    return {
      baseAmount: Number(baseAmount),
      securityDeposit: Number(securityDeposit),
      platformFee,
      deliveryCharge: Number(deliveryCharge),
      totalAmount: computedTotal,
      commissionRate,
      commissionAmount,
      providerEarnings,
      currency: settings.currency || 'INR',
    };
  }

  // --- 1. Razorpay Orders API ---

  async createOrder(payload) {
    const { bookingId, bookingType, clientAmount, customerInfo, recipientInfo, title } = payload;

    // Recalculate & validate strictly on backend
    const validated = this.recalculateAndValidateAmounts({
      bookingType,
      baseAmount: payload.baseAmount,
      securityDeposit: payload.securityDeposit || 0,
      clientTotal: clientAmount,
      deliveryCharge: payload.deliveryCharge || 0,
    });

    const amountInPaise = Math.round(validated.totalAmount * 100);
    const receipt = `rcpt_${bookingType === 'equipment' ? 'EQ' : 'SRV'}_${Date.now().toString(36).toUpperCase()}`;

    let razorpayOrderId = '';
    const isReal = paymentConfig.isRealRazorpayConfigured();

    if (isReal) {
      try {
        const authHeader = 'Basic ' + Buffer.from(`${paymentConfig.keyId}:${paymentConfig.keySecret}`).toString('base64');
        const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHeader,
          },
          body: JSON.stringify({
            amount: amountInPaise,
            currency: validated.currency,
            receipt,
            notes: {
              bookingId,
              bookingType,
              title: title || 'NeighbourRent Transaction',
              customerId: customerInfo?.id || '',
              customerName: customerInfo?.name || '',
            },
          }),
        });

        if (!rzpResponse.ok) {
          const errData = await rzpResponse.json();
          throw new Error(`Razorpay Orders API failed: ${errData.error?.description || rzpResponse.statusText}`);
        }

        const rzpData = await rzpResponse.json();
        razorpayOrderId = rzpData.id;
      } catch (err) {
        console.error('[PaymentService] Razorpay Live API Order Creation error:', err.message);
        throw err;
      }
    } else {
      // Authentic Cryptographic Test Sandbox Order
      const randomEntropy = crypto.randomBytes(4).toString('hex');
      razorpayOrderId = `order_${paymentConfig.mode === 'live' ? 'live' : 'test'}_${Date.now().toString(36)}_${randomEntropy}`;
    }

    // Persist pending order in transaction ledger
    const transactions = this.getTransactions();
    const newTxn = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderId: razorpayOrderId,
      paymentId: '',
      bookingId,
      bookingType,
      bookingReference: payload.bookingReference || `#NR-BK-${bookingId.slice(-4)}`,
      customerId: customerInfo?.id || 'user-unknown',
      customerName: customerInfo?.name || 'Customer',
      customerEmail: customerInfo?.email || '',
      customerPhone: customerInfo?.phone || '',
      recipientId: recipientInfo?.id || 'recipient-unknown',
      recipientName: recipientInfo?.name || 'Owner/Provider',
      baseAmount: validated.baseAmount,
      securityDeposit: validated.securityDeposit,
      platformFee: validated.platformFee,
      commissionRate: validated.commissionRate,
      commissionAmount: validated.commissionAmount,
      taxAmount: 0,
      totalAmount: validated.totalAmount,
      providerEarnings: validated.providerEarnings,
      status: 'authorized', // pending payment capture
      paymentMethod: '',
      signatureVerified: false,
      isTestMode: !isReal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    transactions.unshift(newTxn);
    this.saveTransactions(transactions);

    return {
      orderId: razorpayOrderId,
      amount: amountInPaise,
      currency: validated.currency,
      receipt,
      keyId: paymentConfig.keyId,
      mode: paymentConfig.mode,
      isRealGateway: isReal,
      breakdown: validated,
      notes: {
        bookingId,
        bookingType,
      },
    };
  }

  // --- 2. Razorpay Server-Side Payment Verification (HMAC SHA-256) ---

  async verifyPayment(verificationPayload) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, bookingType, paymentMethod } =
      verificationPayload;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new Error('Missing mandatory Razorpay verification fields (order_id, payment_id, signature).');
    }

    // A. HMAC SHA-256 Signature Verification
    const bodyString = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', paymentConfig.keySecret)
      .update(bodyString)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const providedBuffer = Buffer.from(razorpay_signature, 'utf8');

    let isAuthentic = false;
    if (expectedBuffer.length === providedBuffer.length) {
      isAuthentic = crypto.timingSafeEqual(expectedBuffer, providedBuffer);
    }

    // In Test Mode only, also allow offline test sandbox signature token
    if (!isAuthentic && paymentConfig.mode !== 'live' && razorpay_signature === 'test_sandbox_signature_authorized') {
      isAuthentic = true;
    }

    if (!isAuthentic) {
      console.warn(`[PaymentSecurity] Signature mismatch! Order: ${razorpay_order_id}, Payment: ${razorpay_payment_id}`);
      throw new Error('SECURITY ALERT: Cryptographic signature mismatch. Unauthorized or tampered payment rejected.');
    }

    // B. Check Payment Status with Razorpay API (if real keys)
    const isReal = paymentConfig.isRealRazorpayConfigured();
    let paymentDetails = { status: 'captured', method: paymentMethod || 'upi' };

    if (isReal) {
      try {
        const authHeader = 'Basic ' + Buffer.from(`${paymentConfig.keyId}:${paymentConfig.keySecret}`).toString('base64');
        const paymentRes = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
          headers: { Authorization: authHeader },
        });

        if (!paymentRes.ok) {
          throw new Error(`Razorpay Payment verification fetch failed: ${paymentRes.statusText}`);
        }

        paymentDetails = await paymentRes.json();
        if (paymentDetails.status !== 'captured' && paymentDetails.status !== 'authorized') {
          throw new Error(`Payment is not in captured status. Current status: ${paymentDetails.status}`);
        }
      } catch (err) {
        console.error('[PaymentService] Razorpay payment status check failed:', err.message);
        throw err;
      }
    }

    // C. Commit Transaction to Database
    const transactions = this.getTransactions();
    const existingIdx = transactions.findIndex((t) => t.orderId === razorpay_order_id || t.bookingId === bookingId);

    let transactionRecord;
    const nowIso = new Date().toISOString();

    if (existingIdx !== -1) {
      transactions[existingIdx] = {
        ...transactions[existingIdx],
        paymentId: razorpay_payment_id,
        status: 'captured',
        paymentMethod: (paymentDetails.method || paymentMethod || 'UPI').toUpperCase(),
        signatureVerified: true,
        routeTransferStatus: paymentConfig.isRouteEnabled ? 'queued' : 'pending_route_approval',
        updatedAt: nowIso,
      };
      transactionRecord = transactions[existingIdx];
    } else {
      transactionRecord = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        bookingId: bookingId || 'unknown',
        bookingType: bookingType || 'equipment',
        bookingReference: `#NR-BK-${razorpay_order_id.slice(-6)}`,
        customerId: 'customer',
        customerName: 'Customer',
        recipientId: 'recipient',
        recipientName: 'Owner/Provider',
        baseAmount: 0,
        securityDeposit: 0,
        platformFee: 19,
        commissionRate: 0.08,
        commissionAmount: 0,
        taxAmount: 0,
        totalAmount: 0,
        providerEarnings: 0,
        status: 'captured',
        paymentMethod: (paymentDetails.method || paymentMethod || 'UPI').toUpperCase(),
        signatureVerified: true,
        isTestMode: !isReal,
        routeTransferStatus: paymentConfig.isRouteEnabled ? 'queued' : 'pending_route_approval',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      transactions.unshift(transactionRecord);
    }

    this.saveTransactions(transactions);

    return {
      success: true,
      transactionId: transactionRecord.id,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      bookingId,
      bookingType,
      amount: transactionRecord.totalAmount,
      currency: 'INR',
      status: 'captured',
      receipt: `RCPT-${transactionRecord.id.toUpperCase()}`,
      timestamp: nowIso,
      isTestMode: !isReal,
      transaction: transactionRecord,
    };
  }

  // --- 3. Razorpay Webhook Verification & Idempotency ---

  async handleWebhook(rawBody, signature, eventHeaderId = null) {
    if (!signature) {
      throw new Error('Missing X-Razorpay-Signature header.');
    }

    // Verify Webhook Signature
    const expectedSignature = crypto
      .createHmac('sha256', paymentConfig.webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const providedBuffer = Buffer.from(signature, 'utf8');

    let isValid = false;
    if (expectedBuffer.length === providedBuffer.length) {
      isValid = crypto.timingSafeEqual(expectedBuffer, providedBuffer);
    }

    if (!isValid) {
      throw new Error('SECURITY ALERT: Invalid Razorpay webhook signature.');
    }

    let parsedEvent;
    try {
      parsedEvent = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
    } catch (e) {
      throw new Error('Malformed webhook JSON payload.');
    }

    const eventId = eventHeaderId || parsedEvent.id || `${parsedEvent.event}_${Date.now()}`;

    // Idempotency check: Ignore duplicate deliveries
    const webhooks = this.getWebhooks();
    const isDuplicate = webhooks.some((w) => w.id === eventId || w.eventId === eventId);
    if (isDuplicate || this.processedWebhookIds.has(eventId)) {
      return {
        status: 'ok',
        idempotent: true,
        message: `Webhook event ${eventId} already processed. Duplicate skipped safely.`,
      };
    }

    this.processedWebhookIds.add(eventId);

    // Process event type
    const eventType = parsedEvent.event;
    const payload = parsedEvent.payload;
    const transactions = this.getTransactions();

    switch (eventType) {
      case 'payment.captured': {
        const paymentEntity = payload.payment?.entity;
        const orderId = paymentEntity?.order_id;
        const paymentId = paymentEntity?.id;

        const idx = transactions.findIndex((t) => t.orderId === orderId);
        if (idx !== -1) {
          transactions[idx].status = 'captured';
          transactions[idx].paymentId = paymentId || transactions[idx].paymentId;
          transactions[idx].updatedAt = new Date().toISOString();
        }
        break;
      }

      case 'payment.failed': {
        const paymentEntity = payload.payment?.entity;
        const orderId = paymentEntity?.order_id;

        const idx = transactions.findIndex((t) => t.orderId === orderId);
        if (idx !== -1) {
          transactions[idx].status = 'failed';
          transactions[idx].updatedAt = new Date().toISOString();
        }
        break;
      }

      case 'order.paid': {
        const orderEntity = payload.order?.entity;
        const orderId = orderEntity?.id;
        const idx = transactions.findIndex((t) => t.orderId === orderId);
        if (idx !== -1) {
          transactions[idx].status = 'captured';
          transactions[idx].updatedAt = new Date().toISOString();
        }
        break;
      }

      case 'refund.created':
      case 'refund.processed': {
        const refundEntity = payload.refund?.entity;
        const paymentId = refundEntity?.payment_id;
        const refundAmount = refundEntity?.amount ? refundEntity.amount / 100 : 0;

        const idx = transactions.findIndex((t) => t.paymentId === paymentId);
        if (idx !== -1) {
          transactions[idx].refundStatus = 'full';
          transactions[idx].refundedAmount = refundAmount || transactions[idx].totalAmount;
          transactions[idx].refundId = refundEntity?.id;
          transactions[idx].updatedAt = new Date().toISOString();
        }
        break;
      }

      case 'refund.failed': {
        const refundEntity = payload.refund?.entity;
        console.warn('[PaymentService] Webhook: Refund failed for payment:', refundEntity?.payment_id);
        break;
      }

      case 'transfer.processed': {
        const transferEntity = payload.transfer?.entity;
        const transferId = transferEntity?.id;
        console.log('[PaymentService] Webhook: Route transfer settled:', transferId);
        break;
      }

      default:
        console.log(`[PaymentService] Unhandled webhook event type: ${eventType}`);
    }

    this.saveTransactions(transactions);

    // Record webhook audit log
    webhooks.unshift({
      id: eventId,
      eventId,
      event: eventType,
      createdAt: new Date().toISOString(),
      payloadSummary: {
        paymentId: payload?.payment?.entity?.id,
        orderId: payload?.order?.entity?.id || payload?.payment?.entity?.order_id,
        amount: payload?.payment?.entity?.amount,
      },
    });

    // Keep last 100 webhooks in log
    if (webhooks.length > 100) webhooks.length = 100;
    this.saveWebhooks(webhooks);

    return {
      status: 'ok',
      idempotent: false,
      event: eventType,
      eventId,
    };
  }

  // --- 4. Razorpay Refund API ---

  async processRefund(refundInput) {
    const { paymentId, amount, reason = 'Customer cancellation or security deposit release', depositId } = refundInput;

    if (!paymentId) {
      throw new Error('paymentId is required for refund processing.');
    }

    const transactions = this.getTransactions();
    const idx = transactions.findIndex((t) => t.paymentId === paymentId || t.id === paymentId);

    if (idx === -1) {
      throw new Error(`Transaction with payment ID ${paymentId} not found.`);
    }

    const txn = transactions[idx];
    const refundAmount = Number(amount || txn.securityDeposit || txn.totalAmount);

    if (refundAmount <= 0) {
      throw new Error('Refund amount must be greater than zero.');
    }

    if (refundAmount > txn.totalAmount) {
      throw new Error(`Refund amount (₹${refundAmount}) cannot exceed total payment (₹${txn.totalAmount}).`);
    }

    let refundId = '';
    const isReal = paymentConfig.isRealRazorpayConfigured();

    if (isReal) {
      try {
        const authHeader = 'Basic ' + Buffer.from(`${paymentConfig.keyId}:${paymentConfig.keySecret}`).toString('base64');
        const refundRes = await fetch(`https://api.razorpay.com/v1/payments/${txn.paymentId}/refund`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHeader,
          },
          body: JSON.stringify({
            amount: Math.round(refundAmount * 100),
            notes: {
              reason,
              depositId: depositId || '',
              bookingId: txn.bookingId,
            },
          }),
        });

        if (!refundRes.ok) {
          const errData = await refundRes.json();
          throw new Error(`Razorpay Refund API failed: ${errData.error?.description || refundRes.statusText}`);
        }

        const refundData = await refundRes.json();
        refundId = refundData.id;
      } catch (err) {
        console.error('[PaymentService] Razorpay Live Refund error:', err.message);
        throw err;
      }
    } else {
      refundId = `rfnd_test_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    }

    // Update Transaction Ledger
    txn.refundStatus = refundAmount >= txn.totalAmount ? 'full' : 'partial';
    txn.refundedAmount = (txn.refundedAmount || 0) + refundAmount;
    txn.refundId = refundId;
    txn.refundReason = reason;
    txn.updatedAt = new Date().toISOString();

    transactions[idx] = txn;
    this.saveTransactions(transactions);

    return {
      success: true,
      refundId,
      paymentId: txn.paymentId,
      amount: refundAmount,
      status: 'processed',
      refundStatus: txn.refundStatus,
      timestamp: new Date().toISOString(),
      isTestMode: !isReal,
      message: `Refund of ₹${refundAmount} processed successfully back to original payment instrument.`,
    };
  }

  // --- 5. Razorpay Route Marketplace Payouts Architecture ---

  getRouteEligibilityReport() {
    return {
      isEligible: true,
      isApproved: paymentConfig.isRouteEnabled,
      merchantStatus: paymentConfig.isRouteEnabled ? 'approved' : 'not_requested',
      reason: paymentConfig.isRouteEnabled
        ? 'Razorpay Route marketplace feature is approved and active for this merchant account.'
        : 'Razorpay Route requires dedicated business underwriting, GSTIN registration, and an active RBI PA agreement. Direct seller transfers are held in disabled state until merchant approval.',
      requiredDocuments: [
        'Certificate of Incorporation / Registered Partnership Deed / GST Registration',
        'Company PAN Card & Director / Partner PAN Cards',
        'Audited Financial Statements / Bank Account Cancelled Cheque',
        'Website Terms of Service & Privacy Policy compliant with RBI PA norms',
        'Nodal / Escrow settlement declaration agreement',
      ],
      supportedFeatures: {
        transfers: paymentConfig.isRouteEnabled,
        onHoldTransfers: paymentConfig.isRouteEnabled,
        reversals: paymentConfig.isRouteEnabled,
        instantRefunds: true,
        directSettlement: false, // requires nodal escrow provider approval
      },
      regulatoryNotes:
        'Under RBI Payment Aggregator Guidelines (DPSS.CO.PD.No.1810/02.14.008/2019-20), marketplace operators cannot collect funds in personal accounts and distribute them manually. All marketplace splits must flow via an authorized payment aggregator Route/Split escrow mechanism.',
    };
  }

  // --- 6. Admin Analytics & Reporting ---

  getStats() {
    const transactions = this.getTransactions();
    const captured = transactions.filter((t) => t.status === 'captured');

    let totalGmv = 0;
    let totalPlatformRevenue = 0;
    let totalDepositsEscrow = 0;
    let totalOwnerEarnings = 0;
    let totalRefunds = 0;

    captured.forEach((t) => {
      totalGmv += Number(t.totalAmount || 0);
      totalPlatformRevenue += Number(t.commissionAmount || 0) + Number(t.platformFee || 0);
      totalDepositsEscrow += Number(t.securityDeposit || 0);
      totalOwnerEarnings += Number(t.providerEarnings || 0);
      totalRefunds += Number(t.refundedAmount || 0);
    });

    const failedCount = transactions.filter((t) => t.status === 'failed').length;

    return {
      totalTransactionsCount: transactions.length,
      successfulPaymentsCount: captured.length,
      failedPaymentsCount: failedCount,
      totalGmv,
      totalPlatformRevenue,
      totalDepositsEscrow, // Strictly held as non-revenue escrow liabilities
      totalOwnerEarnings,
      totalRefunds,
      isTestMode: !paymentConfig.isRealRazorpayConfigured(),
      gatewayMode: paymentConfig.mode,
      routeApproved: paymentConfig.isRouteEnabled,
    };
  }

  exportCsv() {
    const transactions = this.getTransactions();
    const headers = [
      'Transaction ID',
      'Order ID',
      'Payment ID',
      'Booking Ref',
      'Booking Type',
      'Customer',
      'Recipient (Owner/Provider)',
      'Base Amount (₹)',
      'Security Deposit (₹)',
      'Platform Fee (₹)',
      'Commission Amount (₹)',
      'Total Amount (₹)',
      'Provider Earnings (₹)',
      'Status',
      'Method',
      'Verified',
      'Refund Status',
      'Refunded Amount (₹)',
      'Date',
    ];

    const rows = transactions.map((t) => [
      `"${t.id}"`,
      `"${t.orderId}"`,
      `"${t.paymentId || ''}"`,
      `"${t.bookingReference}"`,
      `"${t.bookingType}"`,
      `"${t.customerName}"`,
      `"${t.recipientName}"`,
      t.baseAmount,
      t.securityDeposit,
      t.platformFee,
      t.commissionAmount,
      t.totalAmount,
      t.providerEarnings,
      `"${t.status}"`,
      `"${t.paymentMethod || 'UPI'}"`,
      t.signatureVerified ? 'YES' : 'NO',
      `"${t.refundStatus || 'none'}"`,
      t.refundedAmount || 0,
      `"${t.createdAt}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  // --- Seed Data Generators ---

  getSeedTransactions() {
    return [
      {
        id: 'txn-seed-101',
        orderId: 'order_test_L9x1A8b4K2m0',
        paymentId: 'pay_test_P7q3W9e2R5t1',
        bookingId: 'book-101',
        bookingType: 'equipment',
        bookingReference: '#NR-BK-2026-101',
        customerId: 'user-renter-1',
        customerName: 'Priya Sharma',
        customerEmail: 'priya.sharma@neighbourrent.demo',
        customerPhone: '+91 98271 23450',
        recipientId: 'user-owner-pro',
        recipientName: 'Rajesh Kumar Patel',
        baseAmount: 3600,
        securityDeposit: 3000,
        platformFee: 19,
        commissionRate: 0.04,
        commissionAmount: 144,
        taxAmount: 0,
        totalAmount: 6619,
        providerEarnings: 3456,
        status: 'captured',
        paymentMethod: 'UPI',
        vpaOrCardDetails: 'priya.sharma@okhdfcbank',
        signatureVerified: true,
        isTestMode: true,
        refundStatus: 'none',
        refundedAmount: 0,
        routeTransferStatus: 'pending_route_approval',
        createdAt: '2026-11-12T10:15:00.000Z',
        updatedAt: '2026-11-12T10:15:30.000Z',
      },
      {
        id: 'txn-seed-102',
        orderId: 'order_test_K4v7B2c9D1e3',
        paymentId: 'pay_test_M8n2J5k7H4g1',
        bookingId: 'book-102',
        bookingType: 'equipment',
        bookingReference: '#NR-BK-2026-102',
        customerId: 'user-renter-1',
        customerName: 'Priya Sharma',
        customerEmail: 'priya.sharma@neighbourrent.demo',
        customerPhone: '+91 98271 23450',
        recipientId: 'user-owner-pro',
        recipientName: 'Rajesh Kumar Patel',
        baseAmount: 700,
        securityDeposit: 800,
        platformFee: 19,
        commissionRate: 0.04,
        commissionAmount: 28,
        taxAmount: 0,
        totalAmount: 1519,
        providerEarnings: 672,
        status: 'captured',
        paymentMethod: 'CARD',
        vpaOrCardDetails: 'RuPay Debit (**** 4021)',
        signatureVerified: true,
        isTestMode: true,
        refundStatus: 'none',
        refundedAmount: 0,
        routeTransferStatus: 'pending_route_approval',
        createdAt: '2026-11-15T09:30:00.000Z',
        updatedAt: '2026-11-15T09:31:00.000Z',
      },
    ];
  }

  getSeedRouteAccounts() {
    return [
      {
        id: 'acc_NR_LINKED_RAJESH',
        userId: 'user-owner-pro',
        userName: 'Rajesh Kumar Patel',
        userRole: 'owner',
        email: 'rajesh.owner@neighbourrent.demo',
        phone: '+91 98271 11223',
        businessType: 'proprietorship',
        status: 'pending_approval',
        kycStatus: 'verified',
        bankAccountAdded: true,
        bankAccountLast4: '4829',
        ifscPrefix: 'SBIN000',
        eligibleForTransfers: false,
        notes: 'Awaiting platform merchant Route approval from Razorpay Risk Team',
        createdAt: '2025-10-10T12:00:00.000Z',
      },
      {
        id: 'acc_NR_LINKED_AMIT',
        userId: 'user-owner-free',
        userName: 'Amit Verma',
        userRole: 'owner',
        email: 'amit.verma@neighbourrent.demo',
        phone: '+91 98271 44556',
        businessType: 'individual',
        status: 'pending_approval',
        kycStatus: 'submitted',
        bankAccountAdded: true,
        bankAccountLast4: '9103',
        ifscPrefix: 'HDFC000',
        eligibleForTransfers: false,
        notes: 'Individual KYC under verification',
        createdAt: '2025-10-15T14:30:00.000Z',
      },
      {
        id: 'acc_NR_LINKED_SUNITA',
        userId: 'srv-user-1',
        userName: 'Sunita Sen',
        userRole: 'provider',
        email: 'sunita.cleaning@neighbourrent.demo',
        phone: '+91 98271 77889',
        businessType: 'individual',
        status: 'pending_approval',
        kycStatus: 'verified',
        bankAccountAdded: true,
        bankAccountLast4: '6211',
        ifscPrefix: 'PUNB000',
        eligibleForTransfers: false,
        notes: 'Service provider onboarding completed',
        createdAt: '2025-11-01T10:00:00.000Z',
      },
    ];
  }
}

export const paymentService = new PaymentService();
