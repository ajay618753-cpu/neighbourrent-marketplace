import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { PaymentApiClient } from '../services/paymentApiClient';
import {
  PaymentTransaction,
  PaymentGatewayConfigInfo,
  RouteEligibilityReport,
  RouteLinkedAccount,
} from '../types';
import {
  IndianRupee,
  ShieldCheck,
  CreditCard,
  Download,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowUpRight,
  Sliders,
  Building,
  Users,
  Layers,
  FileSpreadsheet,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

export const AdminPaymentDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'route' | 'settings'>('overview');
  const [stats, setStats] = useState<any>(null);
  const [config, setConfig] = useState<PaymentGatewayConfigInfo | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [routeReport, setRouteReport] = useState<RouteEligibilityReport | null>(null);
  const [routeAccounts, setRouteAccounts] = useState<RouteLinkedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Settings form
  const [equipmentComm, setEquipmentComm] = useState('8');
  const [serviceComm, setServiceComm] = useState('10');
  const [bookingFee, setBookingFee] = useState('19');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Refund modal state
  const [selectedTxnForRefund, setSelectedTxnForRefund] = useState<PaymentTransaction | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);
  const [refundAlert, setRefundAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsData, configData, txnsData, routeStatus, accountsData] = await Promise.all([
        PaymentApiClient.getStats(),
        PaymentApiClient.getConfig(),
        PaymentApiClient.getTransactions(),
        PaymentApiClient.getRouteStatus(),
        PaymentApiClient.getRouteAccounts(),
      ]);

      setStats(statsData);
      setConfig(configData);
      setTransactions(txnsData);
      setRouteReport(routeStatus);
      setRouteAccounts(accountsData);

      if (configData) {
        setEquipmentComm(String(Math.round((configData.equipmentCommissionRate || 0.08) * 100)));
        setServiceComm(String(Math.round((configData.serviceCommissionRate || 0.1) * 100)));
        setBookingFee(String(configData.bookingFee || 19));
      }
    } catch (err) {
      console.error('Failed loading admin payment data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await PaymentApiClient.updateSettings({
        equipmentCommissionRate: Number(equipmentComm) / 100,
        serviceCommissionRate: Number(serviceComm) / 100,
        bookingFacilitationFee: Number(bookingFee),
      });
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed saving settings');
    }
  };

  const handleExecuteRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxnForRefund) return;
    setIsProcessingRefund(true);
    setRefundAlert(null);

    try {
      const res = await PaymentApiClient.processRefund({
        paymentId: selectedTxnForRefund.paymentId,
        amount: Number(refundAmount),
        reason: refundReason || 'Admin authorized refund / deposit release',
      });

      if (res.success) {
        setRefundAlert({
          type: 'success',
          message: `Refund of ₹${res.amount} processed successfully via ${config?.provider.toUpperCase() || 'Razorpay'}. Reference: ${res.refundId}`,
        });
        loadData();
        setTimeout(() => {
          setSelectedTxnForRefund(null);
          setRefundAlert(null);
        }, 2000);
      }
    } catch (err: any) {
      setRefundAlert({
        type: 'error',
        message: err.message || 'Refund processing failed.',
      });
    } finally {
      setIsProcessingRefund(false);
    }
  };

  // Filtered transactions
  const filteredTransactions = transactions.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (typeFilter && t.bookingType !== typeFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        t.id.toLowerCase().includes(q) ||
        (t.paymentId && t.paymentId.toLowerCase().includes(q)) ||
        t.orderId.toLowerCase().includes(q) ||
        t.bookingReference.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.recipientName.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Payment Gateway & Revenue Management
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                config?.mode === 'live'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  config?.mode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              Razorpay {config?.mode === 'live' ? 'Live Mode' : 'Test Mode Sandbox'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Genuine Razorpay Orders, HMAC SHA-256 Verification, Non-Revenue Escrow Segregation & Route Marketplace Architecture
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <a
            href={PaymentApiClient.downloadCsvUrl()}
            download
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Download CSV Report</span>
          </a>

          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition shadow-sm"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-bold gap-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 transition border-b-2 ${
            activeTab === 'overview'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Financial Overview & KPIs
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`pb-3 transition border-b-2 flex items-center gap-2 ${
            activeTab === 'transactions'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <span>Transactions Ledger</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px]">
            {transactions.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('route')}
          className={`pb-3 transition border-b-2 flex items-center gap-2 ${
            activeTab === 'route'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <span>Razorpay Route (Marketplace Payouts)</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
            Pending Approval
          </span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 transition border-b-2 ${
            activeTab === 'settings'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Commission & Fee Settings
        </button>
      </div>

      {/* TAB 1: FINANCIAL OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total GMV */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Transaction Volume (GMV)
              </span>
              <div className="text-2xl font-black text-navy-900 font-mono">
                ₹{(stats?.totalGmv || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-500">
                {stats?.successfulPaymentsCount || 0} captured payments • 100% verified
              </p>
            </div>

            {/* Platform Net Revenue */}
            <div className="bg-white rounded-3xl p-5 border border-brand-200/80 bg-brand-50/20 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-brand-900 uppercase tracking-wider block">
                  Platform Net Revenue
                </span>
                <span className="text-[10px] font-bold text-brand-700 bg-brand-100 px-2 py-0.5 rounded">
                  Earned
                </span>
              </div>
              <div className="text-2xl font-black text-brand-700 font-mono">
                ₹{(stats?.totalPlatformRevenue || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-500">
                Commissions (8% EQ, 10% SRV) + ₹19 Booking Fees
              </p>
            </div>

            {/* Refundable Deposits in Escrow */}
            <div className="bg-white rounded-3xl p-5 border border-emerald-200 bg-emerald-50/20 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider block">
                  Deposits in Escrow
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-800 font-mono">
                ₹{(stats?.totalDepositsEscrow || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-emerald-900 font-medium">
                Non-Revenue Guarantee: Held strictly as customer liability
              </p>
            </div>

            {/* Total Refunds Processed */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Refunds Disbursed
              </span>
              <div className="text-2xl font-black text-slate-800 font-mono">
                ₹{(stats?.totalRefunds || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-500">
                Returned to original UPI / Card instruments
              </p>
            </div>
          </div>

          {/* Revenue Model Breakdown Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Transparent Fund Separation & Accounting Model
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-sm">1. Customer Payment Flow</span>
                <p className="text-slate-600 leading-relaxed">
                  Renters and customers pay upfront through Razorpay Standard Checkout (UPI, RuPay, Cards, NetBanking). The total includes base rental/labor fee, ₹19 booking fee, and security deposit where applicable.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-brand-50/50 border border-brand-200 space-y-2">
                <span className="font-bold text-brand-900 block text-sm">2. Platform Earnings (Take-Rate)</span>
                <p className="text-slate-600 leading-relaxed">
                  The platform strictly recognizes: <strong>{Number(equipmentComm)}%</strong> on equipment rentals, <strong>{Number(serviceComm)}%</strong> on local services, and the flat <strong>₹{bookingFee}</strong> booking facilitation fee.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <span className="font-bold text-emerald-950 block text-sm">3. Non-Revenue Escrow Segregation</span>
                <p className="text-emerald-900 leading-relaxed">
                  Under RBI Payment Aggregator guidelines, refundable deposits are never treated as operating turnover or vendor payout. They are refunded 100% upon digital return confirmation.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSACTIONS LEDGER */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Payment ID, Order ID, Booking Ref, Customer, or Owner..."
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-brand-500 focus:border-brand-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700"
              >
                <option value="">All Statuses</option>
                <option value="captured">Captured (Paid)</option>
                <option value="refunded">Refunded</option>
                <option value="failed">Failed</option>
                <option value="authorized">Pending</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white text-slate-700"
              >
                <option value="">All Categories</option>
                <option value="equipment">Equipment Rentals</option>
                <option value="service">Local Services</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Reference / Txn ID</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Customer & Recipient</th>
                    <th className="px-5 py-3.5 text-right">Base Fee</th>
                    <th className="px-5 py-3.5 text-right">Deposit</th>
                    <th className="px-5 py-3.5 text-right">Commission</th>
                    <th className="px-5 py-3.5 text-right">Total Paid</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-10 text-slate-400">
                        No transactions match your search filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70 transition">
                        <td className="px-5 py-4">
                          <span className="font-mono font-bold text-brand-700 block">
                            {t.bookingReference}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                            {t.paymentId || t.orderId}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(t.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              t.bookingType === 'equipment'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {t.bookingType}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-1">
                            {t.paymentMethod || 'UPI'}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-bold text-slate-900 block">{t.customerName}</span>
                          <span className="text-[11px] text-slate-500">to {t.recipientName}</span>
                        </td>

                        <td className="px-5 py-4 text-right font-mono font-medium text-slate-700">
                          ₹{t.baseAmount}
                        </td>

                        <td className="px-5 py-4 text-right font-mono font-bold text-emerald-800">
                          {t.securityDeposit > 0 ? `₹${t.securityDeposit}` : '—'}
                        </td>

                        <td className="px-5 py-4 text-right font-mono text-brand-700 font-bold">
                          ₹{t.commissionAmount + t.platformFee}
                        </td>

                        <td className="px-5 py-4 text-right font-mono font-extrabold text-navy-900">
                          ₹{t.totalAmount}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              t.status === 'captured'
                                ? 'bg-emerald-100 text-emerald-800'
                                : t.status === 'refunded'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {t.status === 'captured' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            {t.refundStatus === 'full' ? 'Refunded' : t.status.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          {t.status === 'captured' && t.refundStatus !== 'full' && (
                            <button
                              onClick={() => {
                                setSelectedTxnForRefund(t);
                                setRefundAmount(String(t.securityDeposit || t.totalAmount));
                                setRefundReason(t.securityDeposit > 0 ? 'Security deposit release' : 'Cancellation refund');
                              }}
                              className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 transition"
                            >
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RAZORPAY ROUTE MARKETPLACE PAYOUTS */}
      {activeTab === 'route' && (
        <div className="space-y-6">
          {/* Regulatory Warning & Status Header */}
          <div className="bg-amber-50 border border-amber-300 rounded-3xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-extrabold text-amber-950 uppercase tracking-wider">
                  Razorpay Route Marketplace Integration Status: Awaiting Provider Approval
                </h3>
                <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                  In compliance with Reserve Bank of India (RBI) Payment Aggregator norms and platform safety policies, automatic seller transfers remain safely <strong>DISABLED</strong>. Funds cannot be disbursed from personal accounts or unauthorized gateway accounts.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-amber-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-amber-950">
              <div>
                <strong className="block mb-1">Documentation Required for Route Activation:</strong>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {routeReport?.requiredDocuments.map((doc, i) => (
                    <li key={i}>{doc}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="block mb-1">Architecture Readines:</strong>
                <p className="text-slate-700 leading-relaxed">
                  The application has implemented complete Linked Account schemas (`acc_NR_...`), commission split calculations, and transfer webhook listeners. Once Razorpay Risk Underwriting approves our business application, marketplace splitting will be toggled on via `RAZORPAY_ROUTE_ENABLED=true`.
                </p>
              </div>
            </div>
          </div>

          {/* Linked Vendor Accounts Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Linked Vendor Accounts (Equipment Owners & Service Pros)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Linked Account ID</th>
                    <th className="px-4 py-3">Vendor Name</th>
                    <th className="px-4 py-3">Role & Entity</th>
                    <th className="px-4 py-3">Bank Account</th>
                    <th className="px-4 py-3">KYC Status</th>
                    <th className="px-4 py-3">Transfer Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {routeAccounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-800">{acc.id}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{acc.userName}</td>
                      <td className="px-4 py-3 uppercase text-slate-500">
                        {acc.userRole} • {acc.businessType}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700">
                        {acc.bankAccountAdded ? `${acc.ifscPrefix}•••• •••• ${acc.bankAccountLast4}` : 'Pending'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            acc.kycStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {acc.kycStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                          Disabled (Pending Route)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMMISSION & FEE SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Configurable Platform Commission & Facilitation Rates
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Changes update trusted server-side calculations immediately across all new orders.
            </p>
          </div>

          {settingsSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Platform fee configurations updated successfully on the payment server.</span>
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Equipment Rental Commission Rate (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={equipmentComm}
                  onChange={(e) => setEquipmentComm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  %
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Currently 8% for Free tier owners (or 4% for Pro subscribers).
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Local Services Marketplace Commission Rate (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={serviceComm}
                  onChange={(e) => setServiceComm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  %
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Currently 10% commission on home cleaning, repairs, gardening, and tutoring jobs.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Booking Facilitation Fee (₹ Flat)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={bookingFee}
                  onChange={(e) => setBookingFee(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  ₹ INR
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Flat upfront platform fee charged to customer per transaction (covers agreement & support).
              </p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition"
              >
                Save Fee Configurations
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REFUND MODAL */}
      {selectedTxnForRefund && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-navy-900">
                Authorize Gateway Refund
              </h3>
              <button
                onClick={() => setSelectedTxnForRefund(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-1 bg-slate-50 p-3 rounded-xl">
              <div>Booking Ref: <strong>{selectedTxnForRefund.bookingReference}</strong></div>
              <div>Payment ID: <strong className="font-mono">{selectedTxnForRefund.paymentId}</strong></div>
              <div>Total Paid: <strong>₹{selectedTxnForRefund.totalAmount}</strong> (Deposit: ₹{selectedTxnForRefund.securityDeposit})</div>
            </div>

            {refundAlert && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  refundAlert.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {refundAlert.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{refundAlert.message}</span>
              </div>
            )}

            <form onSubmit={handleExecuteRefund} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Refund Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedTxnForRefund.totalAmount}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Reason for Refund
                </label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="e.g. Return inspection passed. Deposit release."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTxnForRefund(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingRefund}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isProcessingRefund ? 'Processing...' : `Disburse ₹${refundAmount} Refund`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
