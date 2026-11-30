# NeighbourRent: Database Architecture & Collection Schema

This document details the relational and document data architecture designed for Cloud Firestore (and implemented in the local reactive storage layer).

---

## 1. `users`
Stores user profile, authentication references, role flags, and subscription levels.
```typescript
interface UserDocument {
  id: string; // e.g. 'user-renter-1'
  name: string; // 'Priya Sharma'
  email: string; // 'priya.renter@neighbourrent.demo'
  phone: string; // '+91 98271 23450'
  role: 'renter' | 'owner' | 'admin';
  activeRoleView?: 'renter' | 'owner'; // Dual-role view toggle
  subscriptionTier: 'free' | 'pro';
  avatar: string; // Storage URL or CDN link
  city: string; // 'Bhilai'
  locality: string; // 'Sector 6'
  rating: number; // 4.9
  reviewCount: number; // 12
  verified: boolean; // true (KYC phone verified)
  joinedDate: string; // '2025-08-14'
  isSuspended: boolean; // false
  activeListingsCount: number; // e.g. 0 or 8
  createdAt: string;
  updatedAt: string;
}
```

---

## 2. `listings`
Catalog of equipment available for rent.
```typescript
interface ListingDocument {
  id: string; // 'list-1'
  title: string; // 'Sony Alpha A7 III Full-Frame Camera'
  category: 'photography' | 'tools' | 'events' | 'audio' | 'electronics' | 'sports' | 'camping' | 'garden' | 'other';
  description: string;
  photos: string[]; // Array of image URLs
  hourlyPrice: number; // 150
  dailyPrice: number; // 1200
  securityDeposit: number; // 3000
  condition: 'like_new' | 'excellent' | 'good' | 'fair';
  locality: string; // 'Sector 6 Market Area'
  city: string; // 'Bhilai'
  lat: number; // 21.1938
  lng: number; // 81.3509
  ownerId: string; // 'user-owner-pro'
  ownerName: string; // 'Rajesh Kumar Patel'
  ownerRating: number; // 4.95
  ownerVerified: boolean; // true
  availabilityStatus: 'available' | 'rented' | 'maintenance';
  isFeatured: boolean; // true
  rating: number; // 4.9
  reviewCount: number; // 18
  accessories: string[]; // ['2x Batteries', 'SD Card', 'Charger']
  rules?: string[]; // ['Indoor use only', 'Handle with clean hands']
  createdAt: string;
  updatedAt: string;
}
```

---

## 3. `bookings`
Core rental transaction record tracking the 11 rental lifecycle stages.
```typescript
interface BookingDocument {
  id: string; // 'book-101'
  listingId: string; // 'list-1'
  listingTitle: string;
  listingPhoto: string;
  renterId: string; // 'user-renter-1'
  renterName: string;
  ownerId: string; // 'user-owner-pro'
  ownerName: string;
  startDate: string; // ISO string
  endDate: string; // ISO string
  rentalType: 'hourly' | 'daily';
  units: number; // Duration count (hours or days)
  rentalCharge: number; // e.g. 3600
  platformFee: number; // Booking facilitation fee (e.g. 19)
  securityDeposit: number; // Refundable deposit (e.g. 3000)
  totalAmount: number; // 6619 (rentalCharge + platformFee + securityDeposit)
  ownerPayout: number; // 3456 (rentalCharge - commissionAmount)
  commissionRate: number; // 0.04 (Pro) or 0.08 (Free)
  commissionAmount: number; // 144
  status:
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
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  handoverConfirmedByOwner: boolean;
  handoverConfirmedByRenter: boolean;
  returnConfirmedByOwner: boolean;
  returnConfirmedByRenter: boolean;
  locationSharingConsent: boolean;
  agreementId?: string; // Reference to 'rentalAgreements'
  disputeId?: string; // Reference to 'disputes'
  pickupAddressApprox: string; // Approximate locality before confirmation
  pickupAddressConfirmed?: string; // Unlocked after payment
  createdAt: string;
  updatedAt: string;
}
```

---

## 4. `conversations` & 5. `messages`
Private in-app booking messaging.
```typescript
interface ConversationDocument {
  id: string; // 'conv-101'
  participantIds: string[]; // ['user-renter-1', 'user-owner-pro']
  participantNames: Record<string, string>;
  lastMessage: string;
  lastMessageTimestamp: string;
  bookingId?: string;
  listingId?: string;
  listingTitle?: string;
}

interface MessageDocument {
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
```

---

## 6. `reviews`
Verified peer review feedback.
```typescript
interface ReviewDocument {
  id: string;
  bookingId: string;
  listingId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  targetId: string; // ID of listing or user reviewed
  targetType: 'listing' | 'owner' | 'renter';
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}
```

---

## 7. `payments`
Gateway transaction records for upfront charges.
```typescript
interface PaymentDocument {
  id: string; // 'pay-101'
  bookingId: string;
  payerId: string;
  amount: number;
  currency: 'INR';
  method: 'upi' | 'card' | 'netbanking';
  gatewayTransactionRef: string;
  status: 'authorized' | 'captured' | 'failed' | 'refunded';
  timestamp: string;
}
```

---

## 8. `deposits`
Security deposit escrow lifecycle records.
```typescript
interface SecurityDepositDocument {
  id: string; // 'dep-101'
  bookingId: string;
  renterId: string;
  ownerId: string;
  amount: number;
  status:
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
  refundAmount: number;
  deductionAmount: number;
  deductionReason?: string;
  transactionRef: string;
  initiatedAt: string;
  resolvedAt?: string;
}
```

---

## 9. `subscriptions`
Owner membership tier tracking.
```typescript
interface SubscriptionDocument {
  id: string;
  ownerId: string;
  tier: 'free' | 'pro';
  monthlyFee: number; // 0 or 149
  commissionRate: number; // 0.08 or 0.04
  maxListings: number; // 3 or 20
  startDate: string;
  renewalDate: string;
  status: 'active' | 'cancelled';
  autoRenew: boolean;
}
```

---

## 10. `supportTickets` & 11. `reports`
User inquiries and listing moderation reports.
```typescript
interface SupportTicketDocument {
  id: string;
  userId: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: string;
}

interface ReportDocument {
  id: string;
  reporterId: string;
  reportedItemId: string;
  itemType: 'listing' | 'user' | 'message';
  reason: string;
  status: 'pending_review' | 'actioned' | 'dismissed';
  createdAt: string;
}
```

---

## 12. `notifications`
In-app dispatch center alerts.
```typescript
interface NotificationDocument {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'handover' | 'location' | 'dispute' | 'system' | 'maintenance';
  read: boolean;
  link?: string;
  createdAt: string;
}
```

---

## 13. `locationSessions` & 14. `locationUpdates`
Consent-based rental location telemetry.
```typescript
interface LocationSessionDocument {
  id: string; // 'loc-101'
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
  simulated: boolean;
}

interface LocationUpdateDocument {
  id: string;
  sessionId: string;
  lat: number;
  lng: number;
  accuracyMeters: number;
  timestamp: string;
}
```

---

## 15. `handoverRecords` & 16. `returnRecords`
Physical condition audit and comparative photos.
```typescript
interface HandoverRecordDocument {
  id: string;
  bookingId: string;
  type: 'handover' | 'return';
  recordedBy: string;
  recorderRole: 'owner' | 'renter';
  photos: string[]; // Inspection photograph URLs
  conditionNotes: string;
  accessoriesChecked: string[];
  timestamp: string;
  confirmed: boolean;
}
```

---

## 17. `rentalAgreements`
Binding electronic rental covenants.
```typescript
interface RentalAgreementDocument {
  id: string;
  bookingId: string;
  agreementNumber: string; // 'NR-AGR-2026-11019'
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
```

---

## 18. `maintenanceRecords`
Equipment servicing schedules.
```typescript
interface MaintenanceRecordDocument {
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
```

---

## 19. `auditLogs`
Immutable security and administrative actions.
```typescript
interface AuditLogDocument {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetResource: string;
  details: string;
  timestamp: string;
}
```
