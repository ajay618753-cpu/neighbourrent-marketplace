export type UserRole = 'renter' | 'owner' | 'admin';
export type SubscriptionTier = 'free' | 'pro';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  activeRoleView?: 'renter' | 'owner' | 'provider'; // Dual/triple-role toggle
  subscriptionTier: SubscriptionTier;
  avatar: string;
  city: string;
  locality: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  joinedDate: string;
  isSuspended: boolean;
  activeListingsCount?: number;
  idVerified?: boolean;
  addressVerified?: boolean;
  phoneVerified?: boolean;
  isServiceProvider?: boolean;
  serviceProfileId?: string;
  availableForWork?: boolean;
}

export type EquipmentCategory =
  | 'photography'
  | 'tools'
  | 'events'
  | 'audio'
  | 'electronics'
  | 'sports'
  | 'camping'
  | 'garden'
  | 'other';

export interface CategoryInfo {
  id: EquipmentCategory;
  name: string;
  hindiName: string;
  icon: string;
  description: string;
  itemCount: number;
}

export type EquipmentCondition = 'like_new' | 'excellent' | 'good' | 'fair';

export interface EquipmentListing {
  id: string;
  title: string;
  category: EquipmentCategory;
  description: string;
  photos: string[];
  hourlyPrice: number;
  dailyPrice: number;
  securityDeposit: number;
  condition: EquipmentCondition;
  locality: string;
  city: string;
  lat: number;
  lng: number;
  ownerId: string;
  ownerName: string;
  ownerRating: number;
  ownerVerified: boolean;
  availabilityStatus: 'available' | 'rented' | 'maintenance';
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
  accessories: string[];
  rules?: string[];
  viewCount?: number;
  rentalCount?: number;
}

export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'payment_pending'
  | 'confirmed'
  | 'active'
  | 'return_requested'
  | 'inspection_pending'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPhoto: string;
  renterId: string;
  renterName: string;
  ownerId: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  rentalType: 'hourly' | 'daily';
  units: number; // hours or days
  rentalCharge: number;
  platformFee: number; // Booking facilitation fee (e.g. ₹19)
  securityDeposit: number; // Refundable deposit
  totalAmount: number; // rentalCharge + platformFee + securityDeposit
  ownerPayout: number; // rentalCharge - commissionAmount
  commissionRate: number; // 0.08 or 0.04
  commissionAmount: number;
  status: BookingStatus;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  handoverConfirmedByOwner: boolean;
  handoverConfirmedByRenter: boolean;
  returnConfirmedByOwner: boolean;
  returnConfirmedByRenter: boolean;
  locationSharingConsent: boolean;
  createdAt: string;
  agreementId?: string;
  disputeId?: string;
  pickupAddressApprox?: string;
  pickupAddressConfirmed?: string;
  bookingReference?: string;
  verificationToken?: string;
  cancellationPolicy?: string;
  optionalProtectionFee?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  modificationRequest?: {
    newStartDate: string;
    newEndDate: string;
    reason: string;
    status: 'pending' | 'accepted' | 'rejected';
    requestedAt: string;
  };
}

export type DepositStatus =
  | 'not_required'
  | 'payment_pending'
  | 'collected'
  | 'provider_confirmation'
  | 'eligible_for_refund'
  | 'refund_processing'
  | 'refunded'
  | 'partially_disputed'
  | 'disputed'
  | 'resolved';

export interface SecurityDeposit {
  id: string;
  bookingId: string;
  renterId: string;
  ownerId: string;
  amount: number;
  status: DepositStatus;
  refundAmount: number;
  deductionAmount: number;
  deductionReason?: string;
  initiatedAt: string;
  resolvedAt?: string;
  transactionRef: string;
}

export interface LocationSession {
  id: string;
  bookingId: string;
  renterId: string;
  ownerId: string;
  equipmentTitle: string;
  isActive: boolean;
  consentGranted: boolean;
  latestLat: number;
  latestLng: number;
  address: string;
  accuracyMeters: number;
  lastUpdatedAt: string;
  startedAt: string;
  endedAt?: string;
  simulated?: boolean;
}

export interface HandoverRecord {
  id: string;
  bookingId: string;
  type: 'handover' | 'return';
  recordedBy: string;
  recorderRole: 'owner' | 'renter';
  photos: string[];
  conditionNotes: string;
  accessoriesChecked: string[];
  timestamp: string;
  confirmed: boolean;
}

export interface RentalAgreement {
  id: string;
  bookingId: string;
  agreementNumber: string;
  bookingReference: string;
  ownerName: string;
  ownerPhone: string;
  renterName: string;
  renterPhone: string;
  equipmentTitle: string;
  equipmentCondition: string;
  accessories: string[];
  startDate: string;
  endDate: string;
  rentalCharge: number;
  depositAmount: number;
  platformFee: number;
  totalPaid: number;
  termsAcceptedDate: string;
  isDemoLegalNotice: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
  bookingId?: string;
  listingId?: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: { [userId: string]: string };
  lastMessage: string;
  lastMessageTimestamp: string;
  bookingId?: string;
  listingId?: string;
  listingTitle?: string;
  unreadCount?: number;
}

export interface Review {
  id: string;
  bookingId: string;
  listingId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  targetId: string;
  targetType: 'listing' | 'owner' | 'renter';
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Dispute {
  id: string;
  bookingId: string;
  openedById: string;
  openedByName: string;
  openedByRole: 'owner' | 'renter';
  againstUserId: string;
  equipmentTitle: string;
  reason: 'damage' | 'missing_item' | 'late_return' | 'unclean' | 'other';
  description: string;
  evidencePhotos: string[];
  claimedAmount: number;
  status: 'opened' | 'under_review' | 'resolved' | 'rejected';
  resolutionNotes?: string;
  adminDecisionAmount?: number;
  openedAt: string;
  resolvedAt?: string;
}

export interface Subscription {
  id: string;
  ownerId: string;
  tier: SubscriptionTier;
  monthlyFee: number;
  commissionRate: number;
  maxListings: number;
  startDate: string;
  renewalDate: string;
  status: 'active' | 'cancelled';
  autoRenew: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'handover' | 'location' | 'dispute' | 'system' | 'maintenance';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface MaintenanceRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  ownerId: string;
  lastServiceDate: string;
  nextServiceDate: string;
  serviceNotes: string;
  cost: number;
  status: 'good' | 'due_soon' | 'overdue';
}

export interface AuditLog {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetResource: string;
  details: string;
  timestamp: string;
}

export interface PublisherSettings {
  websiteName: string;
  logoText: string;
  tagline: string;
  publisherDisplayName: string;
  founderDisplayName: string;
  copyrightText: string;
  websiteDescription: string;
  supportEmail: string;
  supportContact: string;
  aboutUsSummary: string;
  brandAccentColor: string;
}

export interface PlatformSettings {
  bookingFacilitationFee: number; // default ₹19
  freeTierCommissionRate: number; // default 0.08 (8%)
  proTierCommissionRate: number; // default 0.04 (4%)
  serviceCommissionRate: number; // default 0.10 (10%)
  proSubscriptionMonthlyFee: number; // default ₹149
  freeMaxListings: number; // 3
  proMaxListings: number; // 20
  demoMode: boolean;
  publisherSettings?: PublisherSettings;
}

export type ServiceCategory =
  | 'cleaning'
  | 'household'
  | 'repairs'
  | 'gardening'
  | 'moving_events'
  | 'education_digital';

export interface ServiceCategoryInfo {
  id: ServiceCategory;
  name: string;
  hindiName: string;
  icon: string;
  description: string;
  subcategories: string[];
  providerCount: number;
}

export type ServicePricingModel = 'hourly' | 'daily' | 'fixed';

export interface ServiceListing {
  id: string;
  userId: string;
  name: string;
  profilePhoto: string;
  headline: string;
  category: ServiceCategory;
  subcategories: string[];
  skills: string[];
  experienceYears: number;
  description: string;
  city: string;
  workingLocation: string;
  serviceRadiusKm: number;
  hourlyPrice: number;
  dailyPrice: number;
  fixedProjectPrice: number;
  availableDays: string[];
  availableHours: string;
  portfolioPhotos: string[];
  isAvailableForWork: boolean;
  rating: number;
  reviewCount: number;
  completedJobsCount: number;
  verified: boolean;
  createdAt: string;
}

export type ServiceBookingStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ServiceBooking {
  id: string;
  bookingReference: string;
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  providerPhoto: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  category: ServiceCategory;
  serviceDate: string;
  serviceTimeSlot: string;
  pricingType: ServicePricingModel;
  units: number;
  unitRate: number;
  serviceCharge: number;
  platformFee: number;
  commissionRate: number;
  commissionAmount: number;
  providerPayout: number;
  totalAmount: number;
  workRequirements: string;
  status: ServiceBookingStatus;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  createdAt: string;
  completedAt?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export type PaymentGatewayMode = 'test' | 'live';

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi';

export interface PaymentTransaction {
  id: string; // e.g. 'txn-1731800000000'
  orderId: string; // 'order_xxx' or 'ORDER-xxx'
  paymentId: string; // 'pay_xxx' or 'NR-PAY-xxx'
  bookingId: string;
  bookingType: 'equipment' | 'service';
  bookingReference: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  recipientId: string; // Owner ID or Service Provider ID
  recipientName: string;
  baseAmount: number; // Rental charge or Service charge
  securityDeposit: number; // 0 for services, > 0 for equipment
  platformFee: number; // Booking facilitation fee (₹19)
  commissionRate: number; // e.g. 0.08 or 0.10
  commissionAmount: number; // Platform revenue cut
  taxAmount: number; // Applicable taxes
  totalAmount: number; // Total charged to customer in ₹
  providerEarnings: number; // Net amount payable to owner/provider
  status: 'captured' | 'authorized' | 'failed' | 'refunded' | 'partially_refunded';
  paymentMethod: string; // 'UPI', 'CARD', etc.
  vpaOrCardDetails?: string;
  signatureVerified: boolean;
  isTestMode: boolean;
  refundStatus?: 'none' | 'partial' | 'full';
  refundedAmount?: number;
  refundId?: string;
  refundReason?: string;
  routeTransferStatus?: 'pending_route_approval' | 'disabled' | 'queued' | 'transferred' | 'failed';
  routeTransferId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RazorpayOrderCreationResponse {
  orderId: string;
  amount: number; // in paise
  currency: string;
  receipt: string;
  keyId: string;
  mode: PaymentGatewayMode;
  isRealGateway?: boolean;
  notes: Record<string, string>;
  breakdown: {
    baseAmount: number;
    securityDeposit: number;
    platformFee: number;
    totalAmount: number;
    commissionRate: number;
    commissionAmount: number;
    providerEarnings: number;
  };
}

export interface RazorpayPaymentVerifyPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  bookingId: string;
  bookingType: 'equipment' | 'service';
}

export interface RouteLinkedAccount {
  id: string; // 'acc_xxx'
  userId: string;
  userName: string;
  userRole: 'owner' | 'provider';
  email: string;
  phone: string;
  businessType: 'individual' | 'proprietorship' | 'partnership' | 'pvt_ltd';
  status: 'created' | 'under_review' | 'active' | 'suspended' | 'pending_approval';
  kycStatus: 'pending' | 'submitted' | 'verified' | 'rejected';
  bankAccountAdded: boolean;
  bankAccountLast4?: string;
  ifscPrefix?: string;
  eligibleForTransfers: boolean;
  notes?: string;
  createdAt: string;
}

export interface RouteEligibilityReport {
  isEligible: boolean;
  isApproved: boolean;
  merchantStatus: 'not_requested' | 'submitted' | 'under_review' | 'approved' | 'restricted';
  reason: string;
  requiredDocuments: string[];
  supportedFeatures: {
    transfers: boolean;
    onHoldTransfers: boolean;
    reversals: boolean;
    instantRefunds: boolean;
    directSettlement: boolean;
  };
  regulatoryNotes: string;
}

export interface PaymentGatewayConfigInfo {
  provider: 'razorpay';
  mode: PaymentGatewayMode;
  keyId: string;
  isLiveConfigured: boolean;
  isTestConfigured: boolean;
  isRouteEnabled: boolean;
  currency: 'INR';
  bookingFee: number;
  equipmentCommissionRate: number;
  serviceCommissionRate: number;
  merchantName: string;
}

