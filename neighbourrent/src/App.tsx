import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DemoBanner } from './components/DemoBanner';

// Pages
import { HomePage } from './pages/HomePage';
import { ExploreEquipmentPage } from './pages/ExploreEquipmentPage';
import { CategoryPage } from './pages/CategoryPage';
import { ItemDetailsPage } from './pages/ItemDetailsPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { RenterDashboardPage } from './pages/RenterDashboardPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminPaymentDashboardPage } from './pages/AdminPaymentDashboardPage';
import { AddEquipmentPage } from './pages/AddEquipmentPage';
import { EditEquipmentPage } from './pages/EditEquipmentPage';
import { BookingDetailsPage } from './pages/BookingDetailsPage';
import { BookingManagementPage } from './pages/BookingManagementPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentStatusPage } from './pages/PaymentStatusPage';
import { DepositManagementPage } from './pages/DepositManagementPage';
import { RentalLocationMapPage } from './pages/RentalLocationMapPage';
import { EquipmentHandoverPage } from './pages/EquipmentHandoverPage';
import { EquipmentReturnPage } from './pages/EquipmentReturnPage';
import { DigitalRentalAgreementPage } from './pages/DigitalRentalAgreementPage';
import { MessagingPage } from './pages/MessagingPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { DisputeReportingPage } from './pages/DisputeReportingPage';
import { SubscriptionPlansPage } from './pages/SubscriptionPlansPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { FavouriteListingsPage } from './pages/FavouriteListingsPage';
import { SupportCentrePage } from './pages/SupportCentrePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsAndConditionsPage } from './pages/TermsAndConditionsPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { ImpactPage } from './pages/ImpactPage';
import { HowItWorksPage } from './pages/HowItWorksPage';

// NeighbourRent 3.0 Local Services Marketplace Pages
import { HireServicesPage } from './pages/HireServicesPage';
import { ServiceProviderDetailsPage } from './pages/ServiceProviderDetailsPage';
import { RegisterServiceProviderPage } from './pages/RegisterServiceProviderPage';

export const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Top Demonstrator Sandbox Banner */}
      <DemoBanner />

      {/* Main Navigation */}
      <Navbar />

      {/* Application Routing (All 31 Functional Pages) */}
      <main className="flex-1">
        <Routes>
          {/* 1. Home */}
          <Route path="/" element={<HomePage />} />

          {/* 2. Explore */}
          <Route path="/explore" element={<ExploreEquipmentPage />} />

          {/* 3. Category */}
          <Route path="/category/:id" element={<CategoryPage />} />

          {/* 4. Item Details */}
          <Route path="/item/:id" element={<ItemDetailsPage />} />

          {/* 5. Register */}
          <Route path="/register" element={<RegisterPage />} />

          {/* 6. Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* 7. Renter Dashboard */}
          <Route path="/renter" element={<RenterDashboardPage />} />
          <Route path="/renter/bookings" element={<RenterDashboardPage />} />
          <Route path="/renter/deposits" element={<DepositManagementPage />} />

          {/* 8. Owner Dashboard */}
          <Route path="/owner" element={<OwnerDashboardPage />} />
          <Route path="/owner/bookings" element={<OwnerDashboardPage />} />
          <Route path="/owner/earnings" element={<OwnerDashboardPage />} />
          <Route path="/owner/subscription" element={<SubscriptionPlansPage />} />

          {/* 9. Administrator Dashboard */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/payments" element={<AdminPaymentDashboardPage />} />
          <Route path="/admin/disputes" element={<AdminDashboardPage />} />

          {/* 10. Add Equipment */}
          <Route path="/owner/add-listing" element={<AddEquipmentPage />} />

          {/* 11. Edit Equipment */}
          <Route path="/owner/edit-listing/:id" element={<EditEquipmentPage />} />

          {/* 12. Booking Details */}
          <Route path="/bookings/:id" element={<BookingDetailsPage />} />

          {/* 13. Booking Management */}
          <Route path="/bookings" element={<BookingManagementPage />} />

          {/* 14. Checkout */}
          <Route path="/checkout/:id" element={<CheckoutPage />} />
          <Route path="/checkout/service/:id" element={<CheckoutPage />} />

          {/* 15. Payment Status */}
          <Route path="/payment-status/:id" element={<PaymentStatusPage />} />

          {/* 16. Deposit Management */}
          <Route path="/deposits" element={<DepositManagementPage />} />

          {/* 17. Rental Location Map */}
          <Route path="/rental-map/:bookingId" element={<RentalLocationMapPage />} />

          {/* 18. Equipment Handover */}
          <Route path="/handover/:id" element={<EquipmentHandoverPage />} />

          {/* 19. Equipment Return */}
          <Route path="/return/:id" element={<EquipmentReturnPage />} />

          {/* 20. Digital Rental Agreement */}
          <Route path="/agreements/:bookingId" element={<DigitalRentalAgreementPage />} />

          {/* 21. Messaging */}
          <Route path="/messages" element={<MessagingPage />} />

          {/* 22. Reviews */}
          <Route path="/reviews" element={<ReviewsPage />} />

          {/* 23. Dispute Reporting */}
          <Route path="/disputes" element={<DisputeReportingPage />} />
          <Route path="/disputes/new" element={<DisputeReportingPage />} />

          {/* 24. Subscription Plans */}
          <Route path="/subscriptions" element={<SubscriptionPlansPage />} />

          {/* 25. User Profile */}
          <Route path="/profile" element={<UserProfilePage />} />

          {/* 26. Favourite Listings */}
          <Route path="/favourites" element={<FavouriteListingsPage />} />

          {/* 27. Support Centre */}
          <Route path="/support" element={<SupportCentrePage />} />

          {/* 28. About */}
          <Route path="/about" element={<AboutPage />} />

          {/* 29. Contact */}
          <Route path="/contact" element={<ContactPage />} />

          {/* 30. Privacy Policy */}
          <Route path="/privacy" element={<PrivacyPolicyPage />} />

          {/* 31. Terms and Conditions */}
          <Route path="/terms" element={<TermsAndConditionsPage />} />

          {/* Startup Competition Extra Features */}
          <Route path="/calculators" element={<CalculatorsPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />

          {/* NeighbourRent 3.0 Local Services Marketplace (HIRE) */}
          <Route path="/hire" element={<HireServicesPage />} />
          <Route path="/hire/register" element={<RegisterServiceProviderPage />} />
          <Route path="/hire/:id" element={<ServiceProviderDetailsPage />} />
          <Route path="/services" element={<Navigate to="/hire" replace />} />
          <Route path="/services/register" element={<RegisterServiceProviderPage />} />
          <Route path="/services/:id" element={<ServiceProviderDetailsPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
};
