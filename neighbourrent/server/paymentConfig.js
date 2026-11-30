/**
 * NeighbourRent 3.0 - Server-Side Payment Gateway Configuration
 * Handles environment variables, mode switching, Razorpay credentials, and fee structures.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Lightweight native .env loader without external dependencies
function loadEnv() {
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      });
    } catch (e) {
      console.warn('[PaymentConfig] Failed reading .env file:', e.message);
    }
  }
}

loadEnv();

export const paymentConfig = {
  // Gateway Identity & Credentials
  provider: 'razorpay',
  mode: (process.env.RAZORPAY_MODE || 'test').toLowerCase() === 'live' ? 'live' : 'test',
  keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_neighbourrent_demo',
  keySecret: process.env.RAZORPAY_KEY_SECRET || 'nr_sec_test_98273645abcdef01',
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'nr_whsec_test_98273645abcdef01',
  
  // Marketplace Route & Payouts
  isRouteEnabled: process.env.RAZORPAY_ROUTE_ENABLED === 'true',
  routeMerchantId: process.env.RAZORPAY_MERCHANT_ID || 'acc_NR_PLATFORM_MERCHANT',
  
  // Platform Commission & Fee Structures (Configurable via Admin)
  currency: 'INR',
  bookingFacilitationFee: Number(process.env.BOOKING_FACILITATION_FEE || 19),
  equipmentCommissionRate: Number(process.env.COMMISSION_EQUIPMENT || 0.08), // 8% default
  serviceCommissionRate: Number(process.env.COMMISSION_SERVICE || 0.10), // 10% default
  
  // Server Paths
  dataDir: path.join(__dirname, 'data'),
  transactionsFile: path.join(__dirname, 'data', 'transactions.json'),
  webhooksFile: path.join(__dirname, 'data', 'webhooks.json'),
  settingsFile: path.join(__dirname, 'data', 'settings.json'),
  routeAccountsFile: path.join(__dirname, 'data', 'route_accounts.json'),

  // Validation helpers
  isRealRazorpayConfigured() {
    const isTest = this.keyId.startsWith('rzp_test_') && this.keyId.length > 20 && !this.keyId.includes('demo');
    const isLive = this.keyId.startsWith('rzp_live_') && this.keyId.length > 20;
    return this.mode === 'live' ? isLive : isTest;
  },

  getPublicConfig() {
    return {
      provider: 'razorpay',
      mode: this.mode,
      keyId: this.keyId,
      currency: this.currency,
      bookingFee: this.bookingFacilitationFee,
      equipmentCommissionRate: this.equipmentCommissionRate,
      serviceCommissionRate: this.serviceCommissionRate,
      isRealGateway: this.isRealRazorpayConfigured(),
      isRouteEnabled: this.isRouteEnabled,
      merchantName: 'NeighbourRent (नेबररेंट)',
    };
  }
};
