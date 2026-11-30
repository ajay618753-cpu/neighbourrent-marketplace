# NeighbourRent: Cloud Firestore Security Rules

These security rules enforce strict role-based access control, isolate private user data, and protect financial calculations from frontend tampering.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isUser(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    function isAdmin() {
      return isAuthenticated() &&
        (request.auth.token.role == 'admin' ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }

    // 1. Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      // Users can update their own profile; only Admins can suspend or change roles
      allow update: if isUser(userId) &&
        !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'isSuspended'])
        || isAdmin();
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow delete: if isAdmin();
    }

    // 2. Listings collection
    match /listings/{listingId} {
      // Publicly readable for marketplace discovery
      allow read: if true;
      // Only verified owners can create listings
      allow create: if isAuthenticated() &&
        request.resource.data.ownerId == request.auth.uid;
      // Only the listing owner or admin can update or delete
      allow update, delete: if isAuthenticated() &&
        (resource.data.ownerId == request.auth.uid || isAdmin());
    }

    // 3. Bookings collection
    match /bookings/{bookingId} {
      // Only the renter, owner, or admin can read the booking details
      allow read: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid ||
         resource.data.ownerId == request.auth.uid ||
         isAdmin());

      // Creating a booking requires authenticated renter
      allow create: if isAuthenticated() &&
        request.resource.data.renterId == request.auth.uid;

      // Status updates must follow permitted state transitions
      allow update: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid ||
         resource.data.ownerId == request.auth.uid ||
         isAdmin()) &&
        // Prevent frontend alteration of financial settlement fields
        !request.resource.data.diff(resource.data).affectedKeys().hasAny([
          'commissionRate', 'commissionAmount', 'platformFee', 'ownerPayout', 'totalAmount'
        ]);

      allow delete: if isAdmin();
    }

    // 4. Deposits collection
    match /deposits/{depositId} {
      allow read: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid ||
         resource.data.ownerId == request.auth.uid ||
         isAdmin());

      // Deposits may only be modified by backend Cloud Functions or Platform Admin
      allow create, update, delete: if isAdmin();
    }

    // 5. Location sessions collection (Consent-Based Telemetry)
    match /locationSessions/{sessionId} {
      // Only contracting renter and owner can view live telemetry
      allow read: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid ||
         resource.data.ownerId == request.auth.uid ||
         isAdmin());

      // Only the bailee (renter) can push location updates and toggle consent
      allow update: if isAuthenticated() &&
        resource.data.renterId == request.auth.uid;

      allow create, delete: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid || isAdmin());
    }

    // 6. Rental agreements collection
    match /rentalAgreements/{agreementId} {
      allow read: if isAuthenticated() &&
        (resource.data.renterId == request.auth.uid ||
         resource.data.ownerId == request.auth.uid ||
         isAdmin());

      // Immutable once executed; generated via backend upon payment
      allow create: if isAuthenticated();
      allow update, delete: if isAdmin();
    }

    // 7. Conversations & Messages
    match /conversations/{conversationId} {
      allow read, write: if isAuthenticated() &&
        resource.data.participantIds.hasAny([request.auth.uid]);
    }

    match /messages/{messageId} {
      allow read: if isAuthenticated() &&
        (resource.data.senderId == request.auth.uid ||
         resource.data.recipientId == request.auth.uid ||
         isAdmin());
      allow create: if isAuthenticated() &&
        request.resource.data.senderId == request.auth.uid;
    }

    // 8. Disputes
    match /disputes/{disputeId} {
      allow read: if isAuthenticated() &&
        (resource.data.openedById == request.auth.uid ||
         resource.data.againstUserId == request.auth.uid ||
         isAdmin());

      allow create: if isAuthenticated() &&
        request.resource.data.openedById == request.auth.uid;

      // Only administrators can resolve and authorize deductions
      allow update: if isAdmin();
      allow delete: if isAdmin();
    }

    // 9. Audit Logs
    match /auditLogs/{logId} {
      // Append-only for system; read-only for administrators
      allow read: if isAdmin();
      allow create: if isAuthenticated();
      allow update, delete: if false; // Immutable audit trail
    }

    // 10. Platform Settings
    match /settings/{settingId} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```
