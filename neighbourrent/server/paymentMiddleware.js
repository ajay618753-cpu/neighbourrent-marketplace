/**
 * NeighbourRent 3.0 - Server-Side Payment API Middleware
 * Connect / Express compatible HTTP middleware routing all /api/payments/* endpoints.
 */

import { paymentService } from './paymentService.js';
import { paymentConfig } from './paymentConfig.js';
import url from 'url';

export function createPaymentMiddleware() {
  return async function paymentMiddleware(req, res, next) {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname || '';

    // Only intercept /api/payments/* routes
    if (!pathname.startsWith('/api/payments')) {
      return next();
    }

    // CORS & JSON Headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Razorpay-Signature, x-razorpay-signature');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    // Helper: Send JSON response
    const sendJson = (status, data) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    };

    // Helper: Read raw body
    const readBody = () => {
      return new Promise((resolve, reject) => {
        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', () => {
          resolve(raw);
        });
        req.on('error', (err) => {
          reject(err);
        });
      });
    };

    try {
      // 1. GET /api/payments/config - Public configuration
      if (req.method === 'GET' && pathname === '/api/payments/config') {
        const publicConfig = paymentConfig.getPublicConfig();
        const settings = paymentService.getSettings();
        return sendJson(200, {
          success: true,
          ...publicConfig,
          ...settings,
        });
      }

      // 2. POST /api/payments/create-order - Razorpay Orders API
      if (req.method === 'POST' && pathname === '/api/payments/create-order') {
        const rawBody = await readBody();
        const body = JSON.parse(rawBody || '{}');
        const orderResult = await paymentService.createOrder(body);
        return sendJson(200, {
          success: true,
          ...orderResult,
        });
      }

      // 3. POST /api/payments/verify - Server-side Payment Verification
      if (req.method === 'POST' && pathname === '/api/payments/verify') {
        const rawBody = await readBody();
        const body = JSON.parse(rawBody || '{}');
        const verifyResult = await paymentService.verifyPayment(body);
        return sendJson(200, verifyResult);
      }

      // 4. POST /api/payments/webhook - Razorpay Webhook Handler
      if (req.method === 'POST' && pathname === '/api/payments/webhook') {
        const signature = req.headers['x-razorpay-signature'] || req.headers['X-Razorpay-Signature'];
        const eventId = req.headers['x-razorpay-event-id'];
        const rawBody = await readBody();
        const webhookResult = await paymentService.handleWebhook(rawBody, signature, eventId);
        return sendJson(200, webhookResult);
      }

      // 5. POST /api/payments/refund - Razorpay Refund API
      if (req.method === 'POST' && pathname === '/api/payments/refund') {
        const rawBody = await readBody();
        const body = JSON.parse(rawBody || '{}');
        const refundResult = await paymentService.processRefund(body);
        return sendJson(200, refundResult);
      }

      // 6. GET /api/payments/transactions - Financial Ledger
      if (req.method === 'GET' && pathname === '/api/payments/transactions') {
        const query = parsedUrl.query || {};
        let transactions = paymentService.getTransactions();

        if (query.bookingId) {
          transactions = transactions.filter((t) => t.bookingId === query.bookingId);
        }
        if (query.status) {
          transactions = transactions.filter((t) => t.status === query.status);
        }
        if (query.bookingType) {
          transactions = transactions.filter((t) => t.bookingType === query.bookingType);
        }
        if (query.search) {
          const s = query.search.toLowerCase();
          transactions = transactions.filter(
            (t) =>
              t.id.toLowerCase().includes(s) ||
              (t.paymentId && t.paymentId.toLowerCase().includes(s)) ||
              t.orderId.toLowerCase().includes(s) ||
              t.bookingReference.toLowerCase().includes(s) ||
              t.customerName.toLowerCase().includes(s) ||
              t.recipientName.toLowerCase().includes(s)
          );
        }

        return sendJson(200, {
          success: true,
          count: transactions.length,
          transactions,
        });
      }

      // 7. GET /api/payments/stats - Dashboard KPIs
      if (req.method === 'GET' && pathname === '/api/payments/stats') {
        const stats = paymentService.getStats();
        return sendJson(200, {
          success: true,
          stats,
        });
      }

      // 8. GET /api/payments/export-csv - Downloadable Financial Ledger CSV
      if (req.method === 'GET' && pathname === '/api/payments/export-csv') {
        const csvContent = paymentService.exportCsv();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="neighbourrent_financial_ledger_${Date.now()}.csv"`);
        res.end(csvContent);
        return;
      }

      // 9. GET /api/payments/route/status - Route Eligibility & Regulatory Documentation
      if (req.method === 'GET' && pathname === '/api/payments/route/status') {
        const report = paymentService.getRouteEligibilityReport();
        return sendJson(200, {
          success: true,
          report,
        });
      }

      // 10. GET /api/payments/route/accounts - Linked Vendor Accounts
      if (req.method === 'GET' && pathname === '/api/payments/route/accounts') {
        const accounts = paymentService.getRouteAccounts();
        return sendJson(200, {
          success: true,
          accounts,
        });
      }

      // 11. POST /api/payments/route/onboard - Onboard Linked Vendor Account
      if (req.method === 'POST' && pathname === '/api/payments/route/onboard') {
        const rawBody = await readBody();
        const body = JSON.parse(rawBody || '{}');
        const accounts = paymentService.getRouteAccounts();
        const newAccount = {
          id: `acc_NR_${Date.now().toString(36).toUpperCase()}`,
          userId: body.userId || `user_${Date.now()}`,
          userName: body.userName || 'Vendor',
          userRole: body.userRole || 'owner',
          email: body.email || '',
          phone: body.phone || '',
          businessType: body.businessType || 'individual',
          status: 'pending_approval',
          kycStatus: 'submitted',
          bankAccountAdded: Boolean(body.bankAccountNumber),
          bankAccountLast4: body.bankAccountNumber ? body.bankAccountNumber.slice(-4) : '',
          ifscPrefix: body.ifsc ? body.ifsc.slice(0, 4) : '',
          eligibleForTransfers: false,
          notes: 'Awaiting platform merchant Route approval from Razorpay Risk Team',
          createdAt: new Date().toISOString(),
        };
        accounts.unshift(newAccount);
        paymentService.saveRouteAccounts(accounts);
        return sendJson(200, {
          success: true,
          account: newAccount,
          message: 'Vendor linked account created. Payouts remain disabled until Razorpay Route approval.',
        });
      }

      // 12. POST /api/payments/settings - Update Fee & Commission Configurations
      if (req.method === 'POST' && pathname === '/api/payments/settings') {
        const rawBody = await readBody();
        const body = JSON.parse(rawBody || '{}');
        const updated = paymentService.updateSettings(body);
        return sendJson(200, {
          success: true,
          settings: updated,
        });
      }

      // 404 for unknown /api/payments sub-routes
      return sendJson(404, {
        success: false,
        error: 'ENDPOINT_NOT_FOUND',
        message: `Endpoint ${pathname} not found on NeighbourRent Payment API.`,
      });
    } catch (err) {
      console.error(`[PaymentAPI] Error processing ${req.method} ${pathname}:`, err);
      return sendJson(400, {
        success: false,
        error: 'PAYMENT_API_ERROR',
        message: err.message || 'An unexpected error occurred during payment processing.',
      });
    }
  };
}
