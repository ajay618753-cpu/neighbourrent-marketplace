/**
 * NeighbourRent 3.0 - Client-Side Payment API Service
 * Interacts with the trusted server-side Razorpay backend endpoints.
 */

import {
  PaymentTransaction,
  PaymentGatewayConfigInfo,
  RazorpayOrderCreationResponse,
  RazorpayPaymentVerifyPayload,
  RouteEligibilityReport,
  RouteLinkedAccount,
} from '../types';

export class PaymentApiClient {
  private static baseUrl = '/api/payments';

  public static async getConfig(): Promise<PaymentGatewayConfigInfo> {
    try {
      const res = await fetch(`${this.baseUrl}/config`);
      if (!res.ok) throw new Error('Failed to fetch payment config');
      const data = await res.json();
      return data;
    } catch (err) {
      console.warn('[PaymentApiClient] Using fallback test config:', err);
      return {
        provider: 'razorpay',
        mode: 'test',
        keyId: 'rzp_test_neighbourrent_demo',
        isLiveConfigured: false,
        isTestConfigured: true,
        isRouteEnabled: false,
        currency: 'INR',
        bookingFee: 19,
        equipmentCommissionRate: 0.08,
        serviceCommissionRate: 0.10,
        merchantName: 'NeighbourRent (नेबररेंट)',
      };
    }
  }

  public static async createOrder(payload: {
    bookingId: string;
    bookingType: 'equipment' | 'service';
    bookingReference: string;
    baseAmount: number;
    securityDeposit?: number;
    deliveryCharge?: number;
    clientAmount: number;
    title: string;
    customerInfo: { id: string; name: string; email?: string; phone?: string };
    recipientInfo: { id: string; name: string };
  }): Promise<RazorpayOrderCreationResponse> {
    const res = await fetch(`${this.baseUrl}/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || 'Order creation failed on payment server.');
    }

    return await res.json();
  }

  public static async verifyPayment(payload: RazorpayPaymentVerifyPayload & { paymentMethod?: string }): Promise<{
    success: boolean;
    transactionId: string;
    orderId: string;
    paymentId: string;
    receipt: string;
    status: string;
    transaction: PaymentTransaction;
  }> {
    const res = await fetch(`${this.baseUrl}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || 'Payment signature verification failed.');
    }

    return await res.json();
  }

  public static async processRefund(payload: {
    paymentId: string;
    amount?: number;
    reason?: string;
    depositId?: string;
  }): Promise<{
    success: boolean;
    refundId: string;
    amount: number;
    status: string;
    message: string;
  }> {
    const res = await fetch(`${this.baseUrl}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || 'Refund processing failed.');
    }

    return await res.json();
  }

  public static async getTransactions(filters?: {
    bookingId?: string;
    status?: string;
    bookingType?: string;
    search?: string;
  }): Promise<PaymentTransaction[]> {
    const params = new URLSearchParams();
    if (filters?.bookingId) params.append('bookingId', filters.bookingId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.bookingType) params.append('bookingType', filters.bookingType);
    if (filters?.search) params.append('search', filters.search);

    const res = await fetch(`${this.baseUrl}/transactions?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch transactions');
    const data = await res.json();
    return data.transactions || [];
  }

  public static async getStats(): Promise<{
    totalTransactionsCount: number;
    successfulPaymentsCount: number;
    failedPaymentsCount: number;
    totalGmv: number;
    totalPlatformRevenue: number;
    totalDepositsEscrow: number;
    totalOwnerEarnings: number;
    totalRefunds: number;
    isTestMode: boolean;
    gatewayMode: string;
    routeApproved: boolean;
  }> {
    const res = await fetch(`${this.baseUrl}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    const data = await res.json();
    return data.stats;
  }

  public static async getRouteStatus(): Promise<RouteEligibilityReport> {
    const res = await fetch(`${this.baseUrl}/route/status`);
    if (!res.ok) throw new Error('Failed to fetch route status');
    const data = await res.json();
    return data.report;
  }

  public static async getRouteAccounts(): Promise<RouteLinkedAccount[]> {
    const res = await fetch(`${this.baseUrl}/route/accounts`);
    if (!res.ok) throw new Error('Failed to fetch route accounts');
    const data = await res.json();
    return data.accounts || [];
  }

  public static async onboardRouteAccount(data: Partial<RouteLinkedAccount> & { bankAccountNumber?: string; ifsc?: string }): Promise<RouteLinkedAccount> {
    const res = await fetch(`${this.baseUrl}/route/onboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to onboard route account');
    const resJson = await res.json();
    return resJson.account;
  }

  public static async updateSettings(settings: {
    bookingFacilitationFee?: number;
    equipmentCommissionRate?: number;
    serviceCommissionRate?: number;
  }): Promise<void> {
    const res = await fetch(`${this.baseUrl}/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error('Failed to update payment settings');
  }

  public static downloadCsvUrl(): string {
    return `${this.baseUrl}/export-csv`;
  }
}
