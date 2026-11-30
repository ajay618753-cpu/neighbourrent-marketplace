import {
  User,
  EquipmentListing,
  Booking,
  SecurityDeposit,
  LocationSession,
  HandoverRecord,
  RentalAgreement,
  Message,
  Conversation,
  Review,
  Dispute,
  Subscription,
  NotificationItem,
  MaintenanceRecord,
  AuditLog,
  PlatformSettings,
  BookingStatus,
  DepositStatus,
  ServiceListing,
  ServiceBooking,
  ServiceBookingStatus,
  ServiceCategoryInfo,
  PublisherSettings,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_LISTINGS,
  INITIAL_BOOKINGS,
  INITIAL_DEPOSITS,
  INITIAL_LOCATION_SESSIONS,
  INITIAL_AGREEMENTS,
  INITIAL_DISPUTES,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_MAINTENANCE,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_SETTINGS,
  INITIAL_SERVICES,
  INITIAL_SERVICE_BOOKINGS,
  SERVICE_CATEGORIES,
  INITIAL_PUBLISHER_SETTINGS,
} from './mockData';

const STORAGE_KEYS = {
  USERS: 'nr_users',
  CURRENT_USER: 'nr_current_user',
  LISTINGS: 'nr_listings',
  BOOKINGS: 'nr_bookings',
  DEPOSITS: 'nr_deposits',
  LOCATION_SESSIONS: 'nr_locations',
  HANDOVER_RECORDS: 'nr_handovers',
  AGREEMENTS: 'nr_agreements',
  CONVERSATIONS: 'nr_conversations',
  MESSAGES: 'nr_messages',
  REVIEWS: 'nr_reviews',
  DISPUTES: 'nr_disputes',
  SUBSCRIPTIONS: 'nr_subscriptions',
  NOTIFICATIONS: 'nr_notifications',
  MAINTENANCE: 'nr_maintenance',
  AUDIT_LOGS: 'nr_audit_logs',
  SETTINGS: 'nr_settings',
  FAVOURITES: 'nr_favourites',
  RECENTLY_VIEWED: 'nr_recently_viewed',
  SEARCH_HISTORY: 'nr_search_history',
  COMPARISON_LIST: 'nr_comparison_list',
  SERVICES: 'nr_services',
  SERVICE_BOOKINGS: 'nr_service_bookings',
  SERVICE_CATEGORIES: 'nr_service_categories',
  SERVICE_FAVOURITES: 'nr_service_favourites',
};

export const PURGED_LISTING_IDS = new Set([
  'list-11', // Telescopic Aluminum Extension Ladder 16.5 FT
  'list-17', // Heavy Duty 25-Meter Extension Cord Reel
  'list-18', // 10-Inch LED Ring Light with 7-Foot Tripod Stand
  'list-20', // 30-Meter Braided Garden Hose Pipe
  'list-21', // 12V Digital Car Tyre Inflator
  'list-22', // Wireless Presentation Clicker & Red Laser Pointer
  'list-25', // Rechargeable 1000-Lumen LED Camping Lantern
  'list-26', // Digital 50kg Luggage & Parcel Hanging Scale
  'list-37', // Sabyasachi-Inspired Crimson Velvet Bridal Lehenga
  'list-38', // Manyavar Mohey Royal Raw Silk Groom Sherwani
  'list-39', // Manish Malhotra-Style Champagne Ombre Evening Gown
  'list-40', // Raymond Made-to-Measure Italian Wool 3-Piece Tuxedo
  'list-41', // Kundan & Polki Jadau Bridal Jewellery Choker Set
  'list-42', // Tarun Tahiliani-Inspired Pre-Draped Tissue Saree
  'list-43', // Luxury Automatic Diver Watch
  'list-44', // Pure Kanjeevaram Gold Zari Silk Saree
]);

class StorageService {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initSeedData();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  public initSeedData(forceReset = false) {
    if (forceReset || !localStorage.getItem(STORAGE_KEYS.LISTINGS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0])); // Priya Sharma
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(INITIAL_LISTINGS));
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(INITIAL_BOOKINGS));
      localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(INITIAL_DEPOSITS));
      localStorage.setItem(STORAGE_KEYS.LOCATION_SESSIONS, JSON.stringify(INITIAL_LOCATION_SESSIONS));
      localStorage.setItem(STORAGE_KEYS.HANDOVER_RECORDS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.AGREEMENTS, JSON.stringify(INITIAL_AGREEMENTS));
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(INITIAL_CONVERSATIONS));
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(INITIAL_MESSAGES));
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
      localStorage.setItem(STORAGE_KEYS.DISPUTES, JSON.stringify(INITIAL_DISPUTES));
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
      localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(INITIAL_MAINTENANCE));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
      localStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(['list-1', 'list-2']));
      localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(['list-1', 'list-2', 'list-4']));
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(['Sony Alpha', 'Drill Machine', 'Generator', 'Tent']));
      localStorage.setItem(STORAGE_KEYS.COMPARISON_LIST, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
      localStorage.setItem(STORAGE_KEYS.SERVICE_BOOKINGS, JSON.stringify(INITIAL_SERVICE_BOOKINGS));
      localStorage.setItem(STORAGE_KEYS.SERVICE_CATEGORIES, JSON.stringify(SERVICE_CATEGORIES));

      const initialAuditLogs: AuditLog[] = [
        {
          id: 'log-1',
          action: 'SYSTEM_INIT',
          actorId: 'system',
          actorName: 'System Bootstrap',
          actorRole: 'system',
          targetResource: 'demo_environment',
          details: 'Initialized NeighbourRent Hyperlocal Platform Demo Data',
          timestamp: new Date().toISOString(),
        },
      ];
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(initialAuditLogs));
      this.notify();
    } else {
      // Ensure services exist even if listings were already in local storage
      if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
        localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SERVICE_BOOKINGS)) {
        localStorage.setItem(STORAGE_KEYS.SERVICE_BOOKINGS, JSON.stringify(INITIAL_SERVICE_BOOKINGS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SERVICE_CATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.SERVICE_CATEGORIES, JSON.stringify(SERVICE_CATEGORIES));
      }

      // Sync initial listings into existing local storage and purge removed listings
      const storedListingsData = localStorage.getItem(STORAGE_KEYS.LISTINGS);
      if (storedListingsData) {
        try {
          let storedListings: EquipmentListing[] = JSON.parse(storedListingsData);
          storedListings = storedListings.filter((l) => !PURGED_LISTING_IDS.has(l.id));
          const existingIds = new Set(storedListings.map((l) => l.id));
          INITIAL_LISTINGS.forEach((initL) => {
            if (!existingIds.has(initL.id) && !PURGED_LISTING_IDS.has(initL.id)) {
              storedListings.push(initL);
            }
          });
          localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(storedListings));
        } catch (e) {}
      }

      // Ensure platform admin name is updated to Ajay Singh Patel in persistent storage
      const usersData = localStorage.getItem(STORAGE_KEYS.USERS);
      if (usersData) {
        try {
          const storedUsers: User[] = JSON.parse(usersData);
          let modified = false;
          storedUsers.forEach((u) => {
            if (u.id === 'user-admin' || u.role === 'admin') {
              if (u.name.includes('Vikram')) {
                u.name = 'Ajay Singh Patel (Platform Admin)';
                modified = true;
              }
            }
          });
          if (modified) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(storedUsers));
            const currentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
            if (currentUser) {
              const parsedCurrent: User = JSON.parse(currentUser);
              if (parsedCurrent.id === 'user-admin' || parsedCurrent.role === 'admin') {
                parsedCurrent.name = 'Ajay Singh Patel (Platform Admin)';
                localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(parsedCurrent));
              }
            }
          }
        } catch (e) {}
      }

      // Update publisher founder display name if it still has Vikram Patel
      const settingsData = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (settingsData) {
        try {
          const storedSettings = JSON.parse(settingsData);
          if (storedSettings.publisherSettings?.founderDisplayName?.includes('Vikram')) {
            storedSettings.publisherSettings.founderDisplayName = 'Ajay Singh Patel & Founding Team';
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(storedSettings));
          }
        } catch (e) {}
      }
    }
  }

  public resetAllData() {
    localStorage.clear();
    this.initSeedData(true);
    this.notify();
  }

  // --- SETTINGS ---
  public getSettings(): PlatformSettings {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed: PlatformSettings = data ? JSON.parse(data) : INITIAL_SETTINGS;
    if (!parsed.publisherSettings) {
      parsed.publisherSettings = INITIAL_PUBLISHER_SETTINGS;
    }
    if (!parsed.serviceCommissionRate) {
      parsed.serviceCommissionRate = 0.10;
    }
    return parsed;
  }

  public updateSettings(settings: Partial<PlatformSettings>): PlatformSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    this.notify();
    return updated;
  }

  public getPublisherSettings(): PublisherSettings {
    const settings = this.getSettings();
    return settings.publisherSettings || INITIAL_PUBLISHER_SETTINGS;
  }

  public updatePublisherSettings(pubSettings: Partial<PublisherSettings>): PublisherSettings {
    const settings = this.getSettings();
    const currentPub = settings.publisherSettings || INITIAL_PUBLISHER_SETTINGS;
    const updatedPub: PublisherSettings = {
      ...currentPub,
      ...pubSettings,
    };
    this.updateSettings({ publisherSettings: updatedPub });
    return updatedPub;
  }

  // --- USERS ---
  public getUsers(): User[] {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : INITIAL_USERS;
  }

  public getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  public getCurrentUser(): User {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (data) return JSON.parse(data);
    const defaultUser = INITIAL_USERS[0];
    this.setCurrentUser(defaultUser);
    return defaultUser;
  }

  public setCurrentUser(user: User) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    this.notify();
  }

  public updateUser(id: string, updates: Partial<User>): User {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      const current = this.getCurrentUser();
      if (current.id === id) {
        this.setCurrentUser(users[idx]);
      }
      this.notify();
      return users[idx];
    }
    throw new Error('User not found');
  }

  public toggleUserSuspension(userId: string): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    const newStatus = !user.isSuspended;
    this.updateUser(userId, { isSuspended: newStatus });
    this.addAuditLog({
      action: newStatus ? 'USER_SUSPENDED' : 'USER_REINSTATED',
      actorId: this.getCurrentUser().id,
      actorName: this.getCurrentUser().name,
      actorRole: this.getCurrentUser().role,
      targetResource: `user:${userId}`,
      details: `Administrator changed user suspension status to ${newStatus}`,
    });
    return newStatus;
  }

  // --- LISTINGS ---
  public getListings(): EquipmentListing[] {
    const data = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    const parsed: EquipmentListing[] = data ? JSON.parse(data) : INITIAL_LISTINGS;
    return parsed.filter((l) => !PURGED_LISTING_IDS.has(l.id));
  }

  public getListingById(id: string): EquipmentListing | undefined {
    return this.getListings().find((l) => l.id === id);
  }

  public addListing(listingData: Omit<EquipmentListing, 'id' | 'createdAt' | 'rating' | 'reviewCount'>): EquipmentListing {
    const listings = this.getListings();
    const newListing: EquipmentListing = {
      ...listingData,
      id: `list-${Date.now()}`,
      createdAt: new Date().toISOString(),
      rating: 5.0,
      reviewCount: 0,
    };
    listings.unshift(newListing);
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));

    // Update owner listing count
    const owner = this.getUserById(listingData.ownerId);
    if (owner) {
      this.updateUser(owner.id, { activeListingsCount: (owner.activeListingsCount || 0) + 1 });
    }

    this.addAuditLog({
      action: 'LISTING_CREATED',
      actorId: listingData.ownerId,
      actorName: listingData.ownerName,
      actorRole: 'owner',
      targetResource: `listing:${newListing.id}`,
      details: `Created new equipment listing "${newListing.title}" in ${newListing.locality}, ${newListing.city}`,
    });

    this.notify();
    return newListing;
  }

  public updateListing(id: string, updates: Partial<EquipmentListing>): EquipmentListing {
    const listings = this.getListings();
    const idx = listings.findIndex((l) => l.id === id);
    if (idx !== -1) {
      listings[idx] = { ...listings[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
      this.notify();
      return listings[idx];
    }
    throw new Error('Listing not found');
  }

  public deleteListing(id: string): boolean {
    const listings = this.getListings();
    const filtered = listings.filter((l) => l.id !== id);
    if (filtered.length !== listings.length) {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(filtered));
      this.notify();
      return true;
    }
    return false;
  }

  // --- BOOKINGS ---
  public getBookings(): Booking[] {
    const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    const list: Booking[] = data ? JSON.parse(data) : INITIAL_BOOKINGS;
    return list.map((b, idx) => ({
      ...b,
      bookingReference: b.bookingReference || `NR-BK-2026-${(1000 + idx).toString()}`,
      verificationToken: b.verificationToken || `NR-VERIFY-${(100 + idx).toString()}`,
      cancellationPolicy: b.cancellationPolicy || 'Free cancellation with 100% deposit & rental refund up to 24h prior to handover.',
    }));
  }

  public getBookingById(id: string): Booking | undefined {
    return this.getBookings().find((b) => b.id === id);
  }

  public getListingBookedRanges(listingId: string): { startDate: string; endDate: string; bookingId: string }[] {
    const activeStatuses: BookingStatus[] = ['accepted', 'payment_pending', 'confirmed', 'active'];
    return this.getBookings()
      .filter((b) => b.listingId === listingId && activeStatuses.includes(b.status))
      .map((b) => ({ startDate: b.startDate, endDate: b.endDate, bookingId: b.id }));
  }

  public checkBookingConflict(
    listingId: string,
    reqStart: string,
    reqEnd: string,
    excludeBookingId?: string
  ): boolean {
    const reqStartTime = new Date(reqStart).getTime();
    const reqEndTime = new Date(reqEnd).getTime();
    const activeStatuses: BookingStatus[] = ['accepted', 'payment_pending', 'confirmed', 'active'];

    return this.getBookings().some((b) => {
      if (b.listingId !== listingId) return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;
      if (!activeStatuses.includes(b.status)) return false;

      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();

      return Math.max(reqStartTime, bStart) < Math.min(reqEndTime, bEnd);
    });
  }

  public createBooking(params: {
    listing: EquipmentListing;
    renter: User;
    startDate: string;
    endDate: string;
    rentalType: 'hourly' | 'daily';
    units: number;
  }): Booking {
    if (this.checkBookingConflict(params.listing.id, params.startDate, params.endDate)) {
      throw new Error('This equipment is already reserved by another neighbour during the selected timeframe.');
    }

    const settings = this.getSettings();
    const owner = this.getUserById(params.listing.ownerId);
    const isPro = owner?.subscriptionTier === 'pro';
    const commissionRate = isPro ? settings.proTierCommissionRate : settings.freeTierCommissionRate;

    const rate = params.rentalType === 'hourly' ? params.listing.hourlyPrice : params.listing.dailyPrice;
    const rentalCharge = rate * params.units;
    const platformFee = settings.bookingFacilitationFee;
    const securityDeposit = params.listing.securityDeposit;
    const totalAmount = rentalCharge + platformFee + securityDeposit;
    const commissionAmount = Math.round(rentalCharge * commissionRate);
    const ownerPayout = rentalCharge - commissionAmount;

    const randNum = Math.floor(1000 + Math.random() * 9000);
    const bookingReference = `NR-BK-2026-${randNum}`;
    const verificationToken = `NR-VERIFY-${randNum}`;

    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      listingId: params.listing.id,
      listingTitle: params.listing.title,
      listingPhoto: params.listing.photos[0] || '',
      renterId: params.renter.id,
      renterName: params.renter.name,
      ownerId: params.listing.ownerId,
      ownerName: params.listing.ownerName,
      startDate: params.startDate,
      endDate: params.endDate,
      rentalType: params.rentalType,
      units: params.units,
      rentalCharge,
      platformFee,
      securityDeposit,
      totalAmount,
      ownerPayout,
      commissionRate,
      commissionAmount,
      status: 'pending',
      paymentStatus: 'unpaid',
      handoverConfirmedByOwner: false,
      handoverConfirmedByRenter: false,
      returnConfirmedByOwner: false,
      returnConfirmedByRenter: false,
      locationSharingConsent: false,
      createdAt: new Date().toISOString(),
      pickupAddressApprox: `${params.listing.locality}, ${params.listing.city}`,
      bookingReference,
      verificationToken,
      cancellationPolicy: 'Free cancellation with 100% deposit & rental refund up to 24h prior to scheduled handover.',
    };

    const bookings = this.getBookings();
    bookings.unshift(newBooking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    // Notify owner
    this.addNotification({
      userId: params.listing.ownerId,
      title: 'New Booking Request',
      message: `${params.renter.name} requested to rent "${params.listing.title}" for ${params.units} ${params.rentalType === 'hourly' ? 'hours' : 'days'}.`,
      type: 'booking',
      link: `/bookings/${newBooking.id}`,
    });

    this.notify();
    return newBooking;
  }

  public requestBookingModification(
    bookingId: string,
    newStartDate: string,
    newEndDate: string,
    reason: string
  ): Booking {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) throw new Error('Booking not found');
    const b = bookings[idx];

    if (this.checkBookingConflict(b.listingId, newStartDate, newEndDate, b.id)) {
      throw new Error('Selected dates conflict with another confirmed reservation.');
    }

    b.modificationRequest = {
      newStartDate,
      newEndDate,
      reason,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    this.addNotification({
      userId: b.ownerId,
      title: 'Booking Modification Request',
      message: `${b.renterName} requested new dates for "${b.listingTitle}".`,
      type: 'booking',
      link: `/bookings/${b.id}`,
    });

    this.notify();
    return b;
  }

  public respondToBookingModification(bookingId: string, accept: boolean): Booking {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) throw new Error('Booking not found');
    const b = bookings[idx];
    if (!b.modificationRequest) throw new Error('No modification request found');

    if (accept) {
      b.startDate = b.modificationRequest.newStartDate;
      b.endDate = b.modificationRequest.newEndDate;
      b.modificationRequest.status = 'accepted';
      this.addNotification({
        userId: b.renterId,
        title: 'Modification Request Approved!',
        message: `Owner approved updated dates for "${b.listingTitle}".`,
        type: 'booking',
        link: `/bookings/${b.id}`,
      });
    } else {
      b.modificationRequest.status = 'rejected';
      this.addNotification({
        userId: b.renterId,
        title: 'Modification Request Declined',
        message: `Owner could not accommodate changed dates for "${b.listingTitle}".`,
        type: 'booking',
        link: `/bookings/${b.id}`,
      });
    }

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return b;
  }

  public verifyHandoverToken(bookingId: string, token: string): boolean {
    const b = this.getBookingById(bookingId);
    if (!b) return false;
    const t = token.trim().toUpperCase();
    return (
      (b.verificationToken && b.verificationToken.toUpperCase() === t) ||
      (b.bookingReference && b.bookingReference.toUpperCase() === t) ||
      b.id.toUpperCase() === t
    );
  }

  public updateBookingStatus(id: string, status: BookingStatus): Booking {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Booking not found');

    const booking = bookings[idx];
    booking.status = status;

    if (status === 'accepted') {
      booking.status = 'payment_pending';
      this.addNotification({
        userId: booking.renterId,
        title: 'Booking Request Accepted!',
        message: `${booking.ownerName} accepted your rental request for "${booking.listingTitle}". Complete checkout to confirm.`,
        type: 'booking',
        link: `/checkout/${booking.id}`,
      });
    } else if (status === 'rejected') {
      this.addNotification({
        userId: booking.renterId,
        title: 'Booking Request Declined',
        message: `${booking.ownerName} was unable to accept your rental request for "${booking.listingTitle}".`,
        type: 'booking',
        link: `/bookings/${booking.id}`,
      });
    } else if (status === 'active') {
      // Mark listing as rented
      this.updateListing(booking.listingId, { availabilityStatus: 'rented' });
    } else if (status === 'completed' || status === 'cancelled') {
      this.updateListing(booking.listingId, { availabilityStatus: 'available' });
      // Stop location sharing if active
      this.stopLocationSession(booking.id);
    }

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return booking;
  }

  public processBookingPayment(
    bookingId: string,
    paymentMethod: string,
    details?: { orderId?: string; paymentId?: string; transactionId?: string }
  ): Booking {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) throw new Error('Booking not found');

    const booking = bookings[idx];
    booking.paymentStatus = 'paid';
    booking.status = 'confirmed';
    booking.pickupAddressConfirmed = `Plot/Shop #12, Main Road, ${booking.pickupAddressApprox}`;
    if (details?.orderId) booking.razorpayOrderId = details.orderId;
    if (details?.paymentId) booking.razorpayPaymentId = details.paymentId;

    // Create deposit record
    const deposit: SecurityDeposit = {
      id: `dep-${Date.now()}`,
      bookingId: booking.id,
      renterId: booking.renterId,
      ownerId: booking.ownerId,
      amount: booking.securityDeposit,
      status: 'collected',
      refundAmount: 0,
      deductionAmount: 0,
      initiatedAt: new Date().toISOString(),
      transactionRef: details?.paymentId || `DEP-${Date.now()}-${Math.floor(Math.random() * 90000 + 10000)}`,
    };
    const deposits = this.getDeposits();
    deposits.unshift(deposit);
    localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(deposits));

    // Generate digital agreement
    const agreement = this.generateRentalAgreement(booking);
    booking.agreementId = agreement.id;

    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));

    this.addNotification({
      userId: booking.ownerId,
      title: 'Payment Confirmed & Booking Active',
      message: `${booking.renterName} completed payment of ₹${booking.totalAmount} via Razorpay (${paymentMethod.toUpperCase()}). Ready for handover schedule.`,
      type: 'payment',
      link: `/bookings/${booking.id}`,
    });

    this.addNotification({
      userId: booking.renterId,
      title: 'Booking Confirmed!',
      message: `Your booking for "${booking.listingTitle}" is confirmed. Pickup address is now unlocked.`,
      type: 'payment',
      link: `/bookings/${booking.id}`,
    });

    this.addAuditLog({
      action: 'PAYMENT_COMPLETED',
      actorId: booking.renterId,
      actorName: booking.renterName,
      actorRole: 'renter',
      targetResource: `Booking:${booking.id}`,
      details: `Paid ₹${booking.totalAmount} via Razorpay ${paymentMethod.toUpperCase()} (Ref: ${details?.paymentId || 'N/A'}). Deposit ₹${booking.securityDeposit} sequestered in non-revenue escrow.`,
    });

    this.notify();
    return booking;
  }

  // --- HANDOVER & RETURN ---
  public confirmHandover(bookingId: string, role: 'owner' | 'renter', conditionNotes: string, photos: string[]): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) throw new Error('Booking not found');

    if (role === 'owner') {
      booking.handoverConfirmedByOwner = true;
    } else {
      booking.handoverConfirmedByRenter = true;
    }

    // Save record
    this.saveHandoverRecord({
      id: `handover-${Date.now()}`,
      bookingId,
      type: 'handover',
      recordedBy: role === 'owner' ? booking.ownerId : booking.renterId,
      recorderRole: role,
      photos,
      conditionNotes,
      accessoriesChecked: ['All standard included items verified'],
      timestamp: new Date().toISOString(),
      confirmed: true,
    });

    // If both confirmed, transition to active
    if (booking.handoverConfirmedByOwner && booking.handoverConfirmedByRenter) {
      booking.status = 'active';
      this.updateListing(booking.listingId, { availabilityStatus: 'rented' });

      // Start consent-based location session if consent granted
      this.initLocationSession(booking);

      this.addNotification({
        userId: booking.renterId,
        title: 'Handover Complete - Rental Live',
        message: `Both parties confirmed handover for "${booking.listingTitle}". Enjoy your rental!`,
        type: 'handover',
        link: `/bookings/${booking.id}`,
      });
      this.addNotification({
        userId: booking.ownerId,
        title: 'Handover Complete - Rental Live',
        message: `Both parties confirmed handover for "${booking.listingTitle}". Item is now in renter care.`,
        type: 'handover',
        link: `/bookings/${booking.id}`,
      });
    }

    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    bookings[idx] = booking;
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return booking;
  }

  public confirmReturn(bookingId: string, role: 'owner' | 'renter', conditionNotes: string, photos: string[]): Booking {
    const booking = this.getBookingById(bookingId);
    if (!booking) throw new Error('Booking not found');

    if (role === 'renter') {
      booking.returnConfirmedByRenter = true;
      booking.status = 'inspection_pending';
    } else {
      booking.returnConfirmedByOwner = true;
    }

    // Save return record
    this.saveHandoverRecord({
      id: `return-${Date.now()}`,
      bookingId,
      type: 'return',
      recordedBy: role === 'owner' ? booking.ownerId : booking.renterId,
      recorderRole: role,
      photos,
      conditionNotes,
      accessoriesChecked: ['Returned items inspected'],
      timestamp: new Date().toISOString(),
      confirmed: true,
    });

    // If both confirmed return, complete booking and initiate deposit refund
    if (booking.returnConfirmedByOwner && booking.returnConfirmedByRenter) {
      booking.status = 'completed';
      this.updateListing(booking.listingId, { availabilityStatus: 'available' });

      // STOP location tracking immediately
      this.stopLocationSession(booking.id);

      // Trigger deposit refund
      this.markDepositEligibleForRefund(booking.id);

      this.addNotification({
        userId: booking.renterId,
        title: 'Rental Completed & Deposit Refund Initiated',
        message: `Return confirmed! Your refundable deposit of ₹${booking.securityDeposit} has been processed for refund.`,
        type: 'handover',
        link: `/renter/deposits`,
      });
      this.addNotification({
        userId: booking.ownerId,
        title: 'Equipment Returned & Rental Completed',
        message: `Return inspection complete for "${booking.listingTitle}". Platform payout credited.`,
        type: 'handover',
        link: `/owner/earnings`,
      });
    }

    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.id === bookingId);
    bookings[idx] = booking;
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    this.notify();
    return booking;
  }

  // --- SECURITY DEPOSITS ---
  public getDeposits(): SecurityDeposit[] {
    const data = localStorage.getItem(STORAGE_KEYS.DEPOSITS);
    return data ? JSON.parse(data) : INITIAL_DEPOSITS;
  }

  public getDepositByBookingId(bookingId: string): SecurityDeposit | undefined {
    return this.getDeposits().find((d) => d.bookingId === bookingId);
  }

  public updateDepositStatus(depositId: string, status: DepositStatus, refundAmount?: number, deductionAmount?: number, deductionReason?: string): SecurityDeposit {
    const deposits = this.getDeposits();
    const idx = deposits.findIndex((d) => d.id === depositId);
    if (idx === -1) throw new Error('Deposit not found');

    const dep = deposits[idx];
    dep.status = status;
    if (refundAmount !== undefined) dep.refundAmount = refundAmount;
    if (deductionAmount !== undefined) dep.deductionAmount = deductionAmount;
    if (deductionReason !== undefined) dep.deductionReason = deductionReason;
    if (status === 'refunded' || status === 'resolved') {
      dep.resolvedAt = new Date().toISOString();
    }

    localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(deposits));
    this.notify();
    return dep;
  }

  public markDepositEligibleForRefund(bookingId: string) {
    const deposit = this.getDepositByBookingId(bookingId);
    if (deposit) {
      deposit.status = 'refunded';
      deposit.refundAmount = deposit.amount;
      deposit.resolvedAt = new Date().toISOString();
      const deposits = this.getDeposits();
      const idx = deposits.findIndex((d) => d.id === deposit.id);
      deposits[idx] = deposit;
      localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(deposits));
      this.notify();
    }
  }

  // --- LOCATION SESSIONS ---
  public getLocationSessions(): LocationSession[] {
    const data = localStorage.getItem(STORAGE_KEYS.LOCATION_SESSIONS);
    return data ? JSON.parse(data) : INITIAL_LOCATION_SESSIONS;
  }

  public getLocationSessionByBookingId(bookingId: string): LocationSession | undefined {
    return this.getLocationSessions().find((l) => l.bookingId === bookingId);
  }

  public initLocationSession(booking: Booking): LocationSession {
    const existing = this.getLocationSessionByBookingId(booking.id);
    if (existing) {
      existing.isActive = true;
      existing.consentGranted = true;
      existing.lastUpdatedAt = new Date().toISOString();
      this.saveLocationSession(existing);
      return existing;
    }

    const listing = this.getListingById(booking.listingId);
    const session: LocationSession = {
      id: `loc-${Date.now()}`,
      bookingId: booking.id,
      renterId: booking.renterId,
      ownerId: booking.ownerId,
      equipmentTitle: booking.listingTitle,
      isActive: true,
      consentGranted: true,
      latestLat: listing ? listing.lat : 21.1938,
      latestLng: listing ? listing.lng : 81.3509,
      address: `${booking.pickupAddressApprox || 'Local area'}, Bhilai/Durg Region`,
      accuracyMeters: 12,
      lastUpdatedAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      simulated: true,
    };
    this.saveLocationSession(session);
    return session;
  }

  public updateLocationSession(bookingId: string, lat: number, lng: number, address: string, accuracy: number): LocationSession {
    let session = this.getLocationSessionByBookingId(bookingId);
    if (!session) {
      const booking = this.getBookingById(bookingId);
      if (!booking) throw new Error('Booking not found');
      session = this.initLocationSession(booking);
    }
    session.latestLat = lat;
    session.latestLng = lng;
    session.address = address;
    session.accuracyMeters = accuracy;
    session.lastUpdatedAt = new Date().toISOString();
    this.saveLocationSession(session);
    return session;
  }

  public toggleLocationConsent(bookingId: string, consent: boolean): LocationSession {
    const session = this.getLocationSessionByBookingId(bookingId);
    if (!session) throw new Error('Location session not found');
    session.consentGranted = consent;
    session.isActive = consent;
    if (!consent) {
      session.endedAt = new Date().toISOString();
    }
    this.saveLocationSession(session);

    this.addAuditLog({
      action: consent ? 'LOCATION_CONSENT_GRANTED' : 'LOCATION_CONSENT_REVOKED',
      actorId: session.renterId,
      actorName: 'Renter',
      actorRole: 'renter',
      targetResource: `locationSession:${session.id}`,
      details: consent
        ? 'Renter explicitly consented to foreground rental location sharing'
        : 'Renter explicitly revoked rental location sharing permission. Updates stopped.',
    });

    return session;
  }

  public stopLocationSession(bookingId: string) {
    const session = this.getLocationSessionByBookingId(bookingId);
    if (session) {
      session.isActive = false;
      session.endedAt = new Date().toISOString();
      this.saveLocationSession(session);
      this.addAuditLog({
        action: 'LOCATION_SESSION_TERMINATED',
        actorId: 'system',
        actorName: 'System Return Trigger',
        actorRole: 'system',
        targetResource: `locationSession:${session.id}`,
        details: 'Rental returned and confirmed. Location sharing automatically terminated.',
      });
    }
  }

  private saveLocationSession(session: LocationSession) {
    const sessions = this.getLocationSessions();
    const idx = sessions.findIndex((s) => s.bookingId === session.bookingId);
    if (idx !== -1) {
      sessions[idx] = session;
    } else {
      sessions.unshift(session);
    }
    localStorage.setItem(STORAGE_KEYS.LOCATION_SESSIONS, JSON.stringify(sessions));
    this.notify();
  }

  // --- HANDOVER RECORDS ---
  public getHandoverRecords(bookingId?: string): HandoverRecord[] {
    const data = localStorage.getItem(STORAGE_KEYS.HANDOVER_RECORDS);
    const records: HandoverRecord[] = data ? JSON.parse(data) : [];
    if (bookingId) {
      return records.filter((r) => r.bookingId === bookingId);
    }
    return records;
  }

  public saveHandoverRecord(record: HandoverRecord) {
    const records = this.getHandoverRecords();
    records.push(record);
    localStorage.setItem(STORAGE_KEYS.HANDOVER_RECORDS, JSON.stringify(records));
    this.notify();
  }

  // --- RENTAL AGREEMENTS ---
  public getAgreements(): RentalAgreement[] {
    const data = localStorage.getItem(STORAGE_KEYS.AGREEMENTS);
    return data ? JSON.parse(data) : INITIAL_AGREEMENTS;
  }

  public getAgreementByBookingId(bookingId: string): RentalAgreement | undefined {
    return this.getAgreements().find((a) => a.bookingId === bookingId);
  }

  public generateRentalAgreement(booking: Booking): RentalAgreement {
    const owner = this.getUserById(booking.ownerId);
    const renter = this.getUserById(booking.renterId);
    const listing = this.getListingById(booking.listingId);

    const agreement: RentalAgreement = {
      id: `agr-${Date.now()}`,
      bookingId: booking.id,
      agreementNumber: `NR-AGR-${new Date().getFullYear()}-${Math.floor(Math.random() * 89999 + 10000)}`,
      bookingReference: booking.id.toUpperCase(),
      ownerName: owner?.name || booking.ownerName,
      ownerPhone: owner?.phone || '+91 94252 87612',
      renterName: renter?.name || booking.renterName,
      renterPhone: renter?.phone || '+91 98271 23450',
      equipmentTitle: booking.listingTitle,
      equipmentCondition: listing?.condition || 'Excellent',
      accessories: listing?.accessories || ['Standard equipment accessories'],
      startDate: booking.startDate,
      endDate: booking.endDate,
      rentalCharge: booking.rentalCharge,
      depositAmount: booking.securityDeposit,
      platformFee: booking.platformFee,
      totalPaid: booking.totalAmount,
      termsAcceptedDate: new Date().toISOString(),
      isDemoLegalNotice: true,
    };

    const agreements = this.getAgreements();
    agreements.unshift(agreement);
    localStorage.setItem(STORAGE_KEYS.AGREEMENTS, JSON.stringify(agreements));
    this.notify();
    return agreement;
  }

  // --- DISPUTES ---
  public getDisputes(): Dispute[] {
    const data = localStorage.getItem(STORAGE_KEYS.DISPUTES);
    return data ? JSON.parse(data) : INITIAL_DISPUTES;
  }

  public openDispute(disputeData: Omit<Dispute, 'id' | 'status' | 'openedAt'>): Dispute {
    const newDispute: Dispute = {
      ...disputeData,
      id: `disp-${Date.now()}`,
      status: 'under_review',
      openedAt: new Date().toISOString(),
    };
    const disputes = this.getDisputes();
    disputes.unshift(newDispute);
    localStorage.setItem(STORAGE_KEYS.DISPUTES, JSON.stringify(disputes));

    // Update booking status
    const booking = this.getBookingById(disputeData.bookingId);
    if (booking) {
      booking.status = 'disputed';
      booking.disputeId = newDispute.id;
      const bookings = this.getBookings();
      const idx = bookings.findIndex((b) => b.id === booking.id);
      bookings[idx] = booking;
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    }

    // Update deposit status to disputed
    const deposit = this.getDepositByBookingId(disputeData.bookingId);
    if (deposit) {
      this.updateDepositStatus(deposit.id, 'disputed', undefined, disputeData.claimedAmount, disputeData.description);
    }

    // Notify Admin
    this.addNotification({
      userId: 'user-admin',
      title: 'New Dispute Escalated',
      message: `${disputeData.openedByName} opened a dispute on ${disputeData.equipmentTitle} claiming ₹${disputeData.claimedAmount}.`,
      type: 'dispute',
      link: '/admin/disputes',
    });

    this.notify();
    return newDispute;
  }

  public resolveDispute(disputeId: string, approvedDeductionAmount: number, notes: string): Dispute {
    const disputes = this.getDisputes();
    const idx = disputes.findIndex((d) => d.id === disputeId);
    if (idx === -1) throw new Error('Dispute not found');

    const dispute = disputes[idx];
    dispute.status = 'resolved';
    dispute.adminDecisionAmount = approvedDeductionAmount;
    dispute.resolutionNotes = notes;
    dispute.resolvedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.DISPUTES, JSON.stringify(disputes));

    // Update Deposit
    const deposit = this.getDepositByBookingId(dispute.bookingId);
    if (deposit) {
      const refund = Math.max(0, deposit.amount - approvedDeductionAmount);
      this.updateDepositStatus(deposit.id, 'resolved', refund, approvedDeductionAmount, notes);
    }

    // Update Booking status to completed
    const booking = this.getBookingById(dispute.bookingId);
    if (booking) {
      booking.status = 'completed';
      const bookings = this.getBookings();
      const bIdx = bookings.findIndex((b) => b.id === booking.id);
      bookings[bIdx] = booking;
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    }

    this.addAuditLog({
      action: 'DISPUTE_RESOLVED_BY_ADMIN',
      actorId: 'user-admin',
      actorName: 'Ajay Singh Patel',
      actorRole: 'admin',
      targetResource: `dispute:${dispute.id}`,
      details: `Admin resolved dispute. Authorized deduction: ₹${approvedDeductionAmount}. Balance refunded to renter. Notes: ${notes}`,
    });

    this.notify();
    return dispute;
  }

  // --- REVIEWS ---
  public getReviews(): Review[] {
    const data = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return data ? JSON.parse(data) : INITIAL_REVIEWS;
  }

  public addReview(reviewData: Omit<Review, 'id' | 'createdAt'>): Review {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const reviews = this.getReviews();
    reviews.unshift(newReview);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));

    // Update target rating
    if (reviewData.targetType === 'listing') {
      const listing = this.getListingById(reviewData.targetId);
      if (listing) {
        const listingReviews = reviews.filter((r) => r.targetId === listing.id);
        const avg = listingReviews.reduce((sum, r) => sum + r.rating, 0) / listingReviews.length;
        this.updateListing(listing.id, { rating: Number(avg.toFixed(2)), reviewCount: listingReviews.length });
      }
    }

    this.notify();
    return newReview;
  }

  // --- MESSAGES & CONVERSATIONS ---
  public getConversations(): Conversation[] {
    const data = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    return data ? JSON.parse(data) : INITIAL_CONVERSATIONS;
  }

  public getMessages(conversationId?: string): Message[] {
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    const messages: Message[] = data ? JSON.parse(data) : INITIAL_MESSAGES;
    if (conversationId) {
      return messages.filter((m) => m.conversationId === conversationId);
    }
    return messages;
  }

  public sendMessage(conversationId: string, sender: User, recipientId: string, content: string, bookingId?: string, listingId?: string): Message {
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: sender.id,
      senderName: sender.name,
      recipientId,
      content,
      timestamp: new Date().toISOString(),
      read: false,
      bookingId,
      listingId,
    };
    const messages = this.getMessages();
    messages.push(newMsg);
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));

    // Update conversation
    const conversations = this.getConversations();
    let conv = conversations.find((c) => c.id === conversationId);
    if (!conv) {
      const recipient = this.getUserById(recipientId);
      conv = {
        id: conversationId,
        participantIds: [sender.id, recipientId],
        participantNames: {
          [sender.id]: sender.name,
          [recipientId]: recipient?.name || 'User',
        },
        lastMessage: content,
        lastMessageTimestamp: newMsg.timestamp,
        bookingId,
        listingId,
      };
      conversations.unshift(conv);
    } else {
      conv.lastMessage = content;
      conv.lastMessageTimestamp = newMsg.timestamp;
    }
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));

    // Add notification
    this.addNotification({
      userId: recipientId,
      title: `New message from ${sender.name}`,
      message: content.length > 50 ? `${content.substring(0, 47)}...` : content,
      type: 'system',
      link: `/messages/${conversationId}`,
    });

    this.notify();
    return newMsg;
  }

  // --- NOTIFICATIONS ---
  public getNotifications(userId?: string): NotificationItem[] {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const list: NotificationItem[] = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
    if (userId) {
      return list.filter((n) => n.userId === userId);
    }
    return list;
  }

  public addNotification(item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) {
    const notifications = this.getNotifications();
    const newNotif: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    notifications.unshift(newNotif);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    this.notify();
  }

  public markNotificationAsRead(id: string) {
    const notifications = this.getNotifications();
    const idx = notifications.findIndex((n) => n.id === id);
    if (idx !== -1) {
      notifications[idx].read = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
      this.notify();
    }
  }

  public markAllNotificationsAsRead(userId: string) {
    const notifications = this.getNotifications();
    notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    this.notify();
  }

  // --- MAINTENANCE ---
  public getMaintenanceRecords(ownerId?: string): MaintenanceRecord[] {
    const data = localStorage.getItem(STORAGE_KEYS.MAINTENANCE);
    const list: MaintenanceRecord[] = data ? JSON.parse(data) : INITIAL_MAINTENANCE;
    if (ownerId) {
      return list.filter((m) => m.ownerId === ownerId);
    }
    return list;
  }

  public addMaintenanceRecord(record: Omit<MaintenanceRecord, 'id'>): MaintenanceRecord {
    const newRecord: MaintenanceRecord = {
      ...record,
      id: `maint-${Date.now()}`,
    };
    const list = this.getMaintenanceRecords();
    list.unshift(newRecord);
    localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(list));
    this.notify();
    return newRecord;
  }

  // --- AUDIT LOGS ---
  public getAuditLogs(): AuditLog[] {
    const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    return data ? JSON.parse(data) : [];
  }

  public addAuditLog(entry: Omit<AuditLog, 'id' | 'timestamp'>) {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      ...entry,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 100))); // keep last 100
  }

  // --- FAVOURITES ---
  public getFavourites(): string[] {
    const data = localStorage.getItem(STORAGE_KEYS.FAVOURITES);
    return data ? JSON.parse(data) : [];
  }

  public toggleFavourite(listingId: string): boolean {
    const favs = this.getFavourites();
    const idx = favs.indexOf(listingId);
    let isFaved = false;
    if (idx !== -1) {
      favs.splice(idx, 1);
      isFaved = false;
    } else {
      favs.push(listingId);
      isFaved = true;
    }
    localStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(favs));
    this.notify();
    return isFaved;
  }

  // --- RECENTLY VIEWED ---
  public getRecentlyViewed(): string[] {
    const data = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
    return data ? JSON.parse(data) : [];
  }

  public addRecentlyViewed(listingId: string): void {
    const list = this.getRecentlyViewed().filter((id) => id !== listingId);
    list.unshift(listingId);
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(list.slice(0, 10)));
    this.notify();
  }

  // --- SEARCH HISTORY ---
  public getSearchHistory(): string[] {
    const data = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return data ? JSON.parse(data) : [];
  }

  public addSearchHistory(query: string): void {
    if (!query || !query.trim()) return;
    const history = this.getSearchHistory().filter((q) => q.toLowerCase() !== query.toLowerCase().trim());
    history.unshift(query.trim());
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history.slice(0, 8)));
    this.notify();
  }

  public clearSearchHistory(): void {
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify([]));
    this.notify();
  }

  // --- COMPARISON ---
  public getComparisonList(): string[] {
    const data = localStorage.getItem(STORAGE_KEYS.COMPARISON_LIST);
    return data ? JSON.parse(data) : [];
  }

  public addToComparison(listingId: string): boolean {
    const list = this.getComparisonList();
    if (list.includes(listingId)) return true;
    if (list.length >= 3) return false;
    list.push(listingId);
    localStorage.setItem(STORAGE_KEYS.COMPARISON_LIST, JSON.stringify(list));
    this.notify();
    return true;
  }

  public removeFromComparison(listingId: string): void {
    const list = this.getComparisonList().filter((id) => id !== listingId);
    localStorage.setItem(STORAGE_KEYS.COMPARISON_LIST, JSON.stringify(list));
    this.notify();
  }

  public clearComparison(): void {
    localStorage.setItem(STORAGE_KEYS.COMPARISON_LIST, JSON.stringify([]));
    this.notify();
  }

  // ==========================================
  // --- LOCAL HIRE & SERVICES MARKETPLACE ---
  // ==========================================

  public getServices(): ServiceListing[] {
    const data = localStorage.getItem(STORAGE_KEYS.SERVICES);
    return data ? JSON.parse(data) : INITIAL_SERVICES;
  }

  public getServiceById(id: string): ServiceListing | undefined {
    return this.getServices().find((s) => s.id === id);
  }

  public getServicesByUserId(userId: string): ServiceListing[] {
    return this.getServices().filter((s) => s.userId === userId);
  }

  public createService(
    data: Omit<ServiceListing, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'completedJobsCount' | 'verified'>
  ): ServiceListing {
    const services = this.getServices();
    const newService: ServiceListing = {
      ...data,
      id: `srv-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      rating: 5.0,
      reviewCount: 0,
      completedJobsCount: 0,
      verified: true,
    };
    services.unshift(newService);
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));

    // Update user profile to reflect service provider role
    const user = this.getUserById(data.userId);
    if (user) {
      this.updateUser(user.id, {
        isServiceProvider: true,
        serviceProfileId: newService.id,
        availableForWork: newService.isAvailableForWork,
      });
    }

    this.addAuditLog({
      action: 'SERVICE_CREATED',
      actorId: data.userId,
      actorName: data.name,
      actorRole: 'provider',
      targetResource: newService.id,
      details: `Created new service provider listing: ${newService.headline}`,
    });

    this.notify();
    return newService;
  }

  public updateService(id: string, updates: Partial<ServiceListing>): ServiceListing | null {
    const services = this.getServices();
    const idx = services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated = { ...services[idx], ...updates };
    services[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    this.notify();
    return updated;
  }

  public deleteService(id: string): void {
    const services = this.getServices().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    this.notify();
  }

  public toggleServiceAvailability(id: string): boolean {
    const service = this.getServiceById(id);
    if (!service) return false;
    const newStatus = !service.isAvailableForWork;
    this.updateService(id, { isAvailableForWork: newStatus });
    return newStatus;
  }

  // --- SERVICE BOOKINGS ---
  public getServiceBookings(): ServiceBooking[] {
    const data = localStorage.getItem(STORAGE_KEYS.SERVICE_BOOKINGS);
    return data ? JSON.parse(data) : INITIAL_SERVICE_BOOKINGS;
  }

  public getServiceBookingById(id: string): ServiceBooking | undefined {
    return this.getServiceBookings().find((b) => b.id === id);
  }

  public getServiceBookingsForCustomer(customerId: string): ServiceBooking[] {
    return this.getServiceBookings().filter((b) => b.customerId === customerId);
  }

  public getServiceBookingsForProvider(providerId: string): ServiceBooking[] {
    return this.getServiceBookings().filter((b) => b.providerId === providerId);
  }

  public checkServiceBookingConflict(providerId: string, serviceDate: string, serviceTimeSlot: string): boolean {
    const bookings = this.getServiceBookings();
    return bookings.some(
      (b) =>
        b.providerId === providerId &&
        b.serviceDate === serviceDate &&
        b.serviceTimeSlot === serviceTimeSlot &&
        (b.status === 'accepted' || b.status === 'in_progress' || b.status === 'pending')
    );
  }

  public createServiceBooking(input: {
    serviceId: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    serviceDate: string;
    serviceTimeSlot: string;
    pricingType: 'hourly' | 'daily' | 'fixed';
    units: number;
    workRequirements: string;
  }): { success: boolean; booking?: ServiceBooking; error?: string } {
    const service = this.getServiceById(input.serviceId);
    if (!service) {
      return { success: false, error: 'Service profile not found.' };
    }

    // Check conflict
    if (this.checkServiceBookingConflict(service.userId, input.serviceDate, input.serviceTimeSlot)) {
      return {
        success: false,
        error: 'This service provider is already booked for this date and time slot. Please select another slot.',
      };
    }

    const settings = this.getSettings();
    let unitRate = 0;
    if (input.pricingType === 'hourly') unitRate = service.hourlyPrice;
    else if (input.pricingType === 'daily') unitRate = service.dailyPrice;
    else unitRate = service.fixedProjectPrice;

    const serviceCharge = unitRate * input.units;
    const platformFee = settings.bookingFacilitationFee || 19;
    const commissionRate = settings.serviceCommissionRate || 0.10;
    const commissionAmount = Math.round(serviceCharge * commissionRate);
    const providerPayout = serviceCharge - commissionAmount;
    const totalAmount = serviceCharge + platformFee;

    const refNumber = `NR-SRV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: ServiceBooking = {
      id: `sb-${Date.now()}`,
      bookingReference: `#${refNumber}`,
      serviceId: service.id,
      serviceTitle: service.headline,
      providerId: service.userId,
      providerName: service.name,
      providerPhoto: service.profilePhoto,
      customerId: input.customerId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerAddress: input.customerAddress,
      category: service.category,
      serviceDate: input.serviceDate,
      serviceTimeSlot: input.serviceTimeSlot,
      pricingType: input.pricingType,
      units: input.units,
      unitRate,
      serviceCharge,
      platformFee,
      commissionRate,
      commissionAmount,
      providerPayout,
      totalAmount,
      workRequirements: input.workRequirements,
      status: 'pending',
      paymentStatus: 'unpaid',
      createdAt: new Date().toISOString(),
    };

    const bookings = this.getServiceBookings();
    bookings.unshift(newBooking);
    localStorage.setItem(STORAGE_KEYS.SERVICE_BOOKINGS, JSON.stringify(bookings));

    // Notify provider
    this.addNotification({
      userId: service.userId,
      title: 'New Service Booking Request!',
      message: `${input.customerName} requested ${service.headline} on ${input.serviceDate} (${input.serviceTimeSlot}). Total: ₹${totalAmount}`,
      type: 'booking',
      link: `/owner`,
    });

    // Notify customer
    this.addNotification({
      userId: input.customerId,
      title: 'Service Booking Confirmed (Demo Payment)',
      message: `Your booking #${refNumber} with ${service.name} has been received.`,
      type: 'payment',
      link: `/renter`,
    });

    this.notify();
    return { success: true, booking: newBooking };
  }

  public updateServiceBookingStatus(id: string, status: ServiceBookingStatus): void {
    const bookings = this.getServiceBookings();
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx !== -1) {
      bookings[idx].status = status;
      if (status === 'completed') {
        bookings[idx].completedAt = new Date().toISOString();
        const service = this.getServiceById(bookings[idx].serviceId);
        if (service) {
          this.updateService(service.id, { completedJobsCount: (service.completedJobsCount || 0) + 1 });
        }
      }
      localStorage.setItem(STORAGE_KEYS.SERVICE_BOOKINGS, JSON.stringify(bookings));

      const b = bookings[idx];
      this.addNotification({
        userId: b.customerId,
        title: `Service Booking Updated: ${status.toUpperCase()}`,
        message: `Booking ${b.bookingReference} status changed to ${status}.`,
        type: 'booking',
        link: `/renter`,
      });

      this.notify();
    }
  }

  public processServiceBookingPayment(
    id: string,
    paymentMethod: string,
    details?: { orderId?: string; paymentId?: string; transactionId?: string }
  ): ServiceBooking {
    const bookings = this.getServiceBookings();
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Service booking not found');

    const booking = bookings[idx];
    booking.paymentStatus = 'paid';
    booking.status = 'accepted';
    if (details?.orderId) booking.razorpayOrderId = details.orderId;
    if (details?.paymentId) booking.razorpayPaymentId = details.paymentId;

    localStorage.setItem(STORAGE_KEYS.SERVICE_BOOKINGS, JSON.stringify(bookings));

    this.addNotification({
      userId: booking.providerId,
      title: 'Payment Confirmed for Service Job!',
      message: `${booking.customerName} completed payment of ₹${booking.totalAmount} via ${paymentMethod.toUpperCase()} (Razorpay). Job is confirmed for ${booking.serviceDate}.`,
      type: 'payment',
      link: '/owner',
    });

    this.addNotification({
      userId: booking.customerId,
      title: 'Service Booking Confirmed!',
      message: `Payment of ₹${booking.totalAmount} verified. ${booking.providerName} will arrive on ${booking.serviceDate} (${booking.serviceTimeSlot}).`,
      type: 'payment',
      link: '/renter',
    });

    this.addAuditLog({
      action: 'SERVICE_PAYMENT_VERIFIED',
      actorId: booking.customerId,
      actorName: booking.customerName,
      actorRole: 'customer',
      targetResource: `ServiceBooking:${booking.id}`,
      details: `Payment ₹${booking.totalAmount} verified via Razorpay (${paymentMethod}). Transaction ID: ${details?.transactionId || 'N/A'}.`,
    });

    this.notify();
    return booking;
  }

  // --- SERVICE CATEGORIES ---
  public getServiceCategories(): ServiceCategoryInfo[] {
    const data = localStorage.getItem(STORAGE_KEYS.SERVICE_CATEGORIES);
    return data ? JSON.parse(data) : SERVICE_CATEGORIES;
  }

  public updateServiceCategories(categories: ServiceCategoryInfo[]): void {
    localStorage.setItem(STORAGE_KEYS.SERVICE_CATEGORIES, JSON.stringify(categories));
    this.notify();
  }
}

export const storageService = new StorageService();
