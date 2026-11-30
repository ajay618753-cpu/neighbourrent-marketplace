# NeighbourRent (नेबररेंट) 3.0 – Rapid Launch Edition
### Hyperlocal Peer-to-Peer Equipment Rental & Local Services Marketplace
**Enterprise-Grade Startup Platform | Dual Rental & Hire Architecture**

NeighbourRent 3.0 is a full-stack, hyperlocal dual marketplace engineered for commercial scalability and startup demonstrations across Indian tier-2/3 cities (initially Durg, Bhilai, and Raipur). It bridges two essential neighborhood economies:

1. **RENT MARKETPLACE (Rent Gear):** Enables individuals and small businesses to safely monetize idle high-value gear (cameras, drones, power tools, camping gear, party audio/visuals) while giving local residents affordable rental access without upfront capital expense.
2. **HIRE MARKETPLACE (Hire Local Experts):** Enables skilled neighbors (home cleaners, electricians, plumbers, appliance technicians, gardeners, movers, home tutors, digital creatives) to advertise their skills, set hourly/daily/project rates, manage live availability, and receive paid service bookings.

---

## 🌟 Key Dual-Marketplace Capabilities

### 1. Dual Homepage Discovery & Hero Actions
- **Dual Hero Action Buttons:** Prominent primary actions: **`RENT EQUIPMENT`** and **`FIND LOCAL SERVICES`**, accompanied by secondary onboarding links: **`Become an Equipment Owner`** and **`Offer Your Services`**.
- **Interactive Dual Search Bar:** Switch between *"Rent Gear"* (by title, category, city) and *"Find Experts"* (by skill, service vertical, locality) with real-time suggestions and popular tags.
- **Top-Rated Local Experts Showcase:** Direct homepage carousel of verified neighborhood pros with ratings, starting rates, and live "Available for Work" status.

### 2. Local Services Marketplace (HIRE Section)
- **Dedicated Discovery Portal (`/hire`):** Multi-facet filtering by 6 service verticals:
  - **Home Cleaning:** Room cleaning, full house cleaning, kitchen cleaning, bathroom cleaning, deep sanitization.
  - **Household Services:** Laundry, ironing, cooking/household assistance.
  - **Repair Services:** Plumbing, certified electrical repairs, appliance maintenance, painting, carpentry.
  - **Gardening:** Lawn maintenance, plant care, terrace gardening assistance.
  - **Moving & Events:** Packing, shifting assistance, event decoration, party setup.
  - **Education & Digital:** Home tutoring, computer assistance, graphic design, photography, video editing.
- **Provider Profiles (`/hire/:id`):** Showcase verified badges, portfolio image galleries, detailed descriptions, hourly/daily/project pricing options, customer reviews, and interactive booking modal.
- **Provider Registration (`/hire/register`):** Instant onboarding form with skill tagging, service radius (km), available working days/hours, portfolio uploads, and "Available for Work" live toggle.

### 3. Smart Conflict-Free Booking Engines
- **Equipment Bookings:** Real-time interactive monthly availability calendar, conflict collision detection, transparent fee breakdown, and standardized reference tags (`#NR-BK-2026-XXXX`).
- **Service Bookings:** Time slot booking (morning, afternoon, evening), task description, pricing model selection (hourly/daily/fixed), automatic schedule conflict validation, and unique service reference tags (`#NR-SRV-2026-XXXX`).

### 4. Non-Revenue Security Deposit Escrow Protection
- **Strict Non-Revenue Guarantee:** Security deposits are sequestered in dedicated escrow and are **never counted as platform revenue or owner payout**. Platform revenue is strictly derived from rental/service commissions and facilitation fees.
- **Transparent Lifecycle Tracking:** 5-stage deposit workflow: *Not Required → Held in Escrow → Inspection In Progress → Dispute Arbitration → 100% Refunded / Arbitrated*.
- **Photographic Audit & QR Mutual Handover:** Pre-handover baseline photos and QR verification tokens (`#NR-BK-...`) eliminate mistaken collections or falsified damage claims.

### 5. Role-Aware Multi-Marketplace Dashboards
- **Renter / Customer Dashboard (`/renter`):** Active equipment rentals with live countdowns, upcoming service jobs hired with status badges, deposit release tracker, printable digital rental agreements, and purchase vs. rental savings calculator.
- **Owner & Service Provider Dashboard (`/owner`):** Dual view combining pending equipment requests, incoming service job requests (Accept / Reject / Mark Done), "My Service Profile" live availability toggle, maintenance logs, SVG revenue trend charts, and CSV earnings export.
- **Admin Governance Portal (`/admin`):**
  - **Combined GMV & Platform Revenue:** Tracks equipment rental volume + service GMV, booking fees, and 10% service commission earnings.
  - **Catalog & Provider Moderation:** Searchable, filterable management tables for equipment listings and service providers with pause/remove controls.
  - **Dispute Evidence Arbitration:** Inspect before-and-after photos and authorize fact-based partial deductions.
  - **Brand & Publisher Settings:** Dynamically configure Website Name, Tagline, Publisher Display Name, Founder Name, Support Email, and Copyright notice, rendered live across the platform.

### 6. Dynamic Brand & Publisher Metadata (Section 11)
- Admins can customize marketplace branding in real time from the Admin Portal.
- The footer and legal pages dynamically render: `"Published by [Configured Publisher Name]"` along with configurable copyright notices and founder attribution.

### 7. Dual Language Engine (English & हिन्दी)
- Instant language toggle in the navigation bar supporting English and Hindi across both Rent and Hire marketplaces.

---

## 👥 Demo Personas (1-Click Switcher in Top Bar)

NeighbourRent features a persistent sandbox demo banner enabling instant role switching with zero authentication friction:

| Persona | Name | Role | Location | Demonstrable Workflows |
|---|---|---|---|---|
| **Verified Renter** | Priya Sharma | Renter (`user-renter-1`) | Bhilai (Sector 6) | Active Sony A7 III rental with live location telemetry; upcoming drill booking; deposit tracker; purchase savings calculator. |
| **Pro Owner** | Rajesh Kumar Patel | Owner Pro (`user-owner-pro`) | Durg (Civil Lines) | 4% commission tier; 8 active listings; pending booking request approval/decline; maintenance reminders; CSV earnings export. |
| **Free Owner** | Amit Verma | Owner Free (`user-owner-free`) | Raipur (Pandri) | 8% commission tier; 3 listing limit; completed rental history with JBL speaker; open damage dispute tracking. |
| **Platform Admin** | Ajay Singh Patel | Admin (`admin`) | Raipur (Telibandha) | Platform GMV & revenue analytics; user suspension controls; dispute arbitration & partial deposit deduction; fee configuration. |

*Note: Any account can also seamlessly toggle between Renting and Listing modes using the user profile menu.*

---

## 🚀 Quick Start & Local Execution

### Prerequisites
- Node.js (v18.0.0 or higher recommended; verified on Node v26.13.1)
- npm (v9.0.0 or higher; verified on npm 11.20.0)

### 1. Installation
Clone or navigate to the repository directory:
```bash
cd neighbourrent
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open your browser to `http://localhost:5173` (or the port indicated in your console output).

### 3. Build for Production
To verify TypeScript integrity and bundle the application into static production assets:
```bash
npm run build
```
Compiled production files will be output to the `dist/` directory.

### 4. Preview Production Build
```bash
npm run preview
```

---

## 📁 Repository Structure

```
neighbourrent/
├── src/
│   ├── types/
│   │   └── index.ts                 # Type definitions (Bookings, Listings, Users, Disputes, etc.)
│   ├── services/
│   │   ├── mockData.ts              # Pre-seeded Indian listings, bookings, reviews & cities
│   │   ├── storageService.ts        # Reactive local storage engine with conflict checking & pub/sub
│   │   ├── authContext.tsx          # Dual-role authentication & persona switcher context
│   │   ├── languageContext.tsx      # English and Hindi localization engine
│   │   ├── locationService.ts       # Foreground browser GPS & simulated telemetry
│   │   └── paymentGateway.ts        # Payment gateway & instant refund simulation
│   ├── components/
│   │   ├── Navbar.tsx               # Sticky header with city selector, dual search, notifications & language
│   │   ├── Footer.tsx               # Dynamic publisher attribution, sitemap, hub badges & legal links
│   │   ├── AdminBrandSettings.tsx   # Live brand & publisher settings editor (Section 11)
│   │   ├── DemoBanner.tsx           # 1-click sandbox switcher & reset data button
│   │   ├── AvailabilityCalendar.tsx # Visual booking calendar with conflict collision detection
│   │   ├── EquipmentComparisonModal.tsx # 3-item side-by-side comparison modal
│   │   ├── ComparisonBar.tsx        # Docked bottom tray for selected comparison items
│   │   ├── HandoverVerificationModal.tsx # QR code & verification token modal
│   │   ├── InteractiveMap.tsx       # Street & satellite telemetry map
│   │   ├── NotificationDrawer.tsx   # Slide-out notification center with unread badges
│   │   └── RatingStars.tsx          # Interactive and display star rating component
│   ├── pages/
│   │   ├── HomePage.tsx             # Dual marketplace landing page with hero, search & expert showcase
│   │   ├── ExploreEquipmentPage.tsx # Advanced multi-filter discovery, price sliders & sorting
│   │   ├── ItemDetailsPage.tsx      # Equipment details, specs, calendar & similar items
│   │   ├── HireServicesPage.tsx     # Local services marketplace discovery & multi-facet filtering
│   │   ├── ServiceProviderDetailsPage.tsx # Provider profile, portfolio gallery & conflict-free booking modal
│   │   ├── RegisterServiceProviderPage.tsx # Provider onboarding form & live availability toggle
│   │   ├── BookingDetailsPage.tsx   # Detailed booking view with QR token & modification requests
│   │   ├── DepositManagementPage.tsx# 5-stage deposit lifecycle, breakdown & refund actions
│   │   ├── EquipmentHandoverPage.tsx# Pre-rental photo upload & accessory checklist verification
│   │   ├── EquipmentReturnPage.tsx  # Post-rental condition audit & side-by-side photo comparison
│   │   ├── RentalLocationMapPage.tsx# Role-restricted live GPS & simulated movement telemetry
│   │   ├── OwnerDashboardPage.tsx   # Equipment + service requests, profile management & combined earnings
│   │   ├── RenterDashboardPage.tsx  # Active rentals, hired service bookings, countdowns & deposits
│   │   ├── AdminDashboardPage.tsx   # Dual GMV, service provider moderation, disputes & publisher settings
│   │   ├── UserProfilePage.tsx      # Profile trust score & verification checklist
│   │   └── ...
│   ├── App.tsx                      # Client-side router configuration (31 functional routes)
│   ├── main.tsx                     # React 18 DOM mount point
│   └── index.css                    # Tailwind CSS utility imports and animations
├── DATABASE_SCHEMA.md               # 19 collection schema specification
├── FIRESTORE_RULES.md               # Production Cloud Firestore security rules
├── PAYMENT_INTEGRATION.md           # Indian payment gateway & escrow architecture
├── BUSINESS_MODEL.md                # Hybrid revenue model & commission structures
├── LOCATION_PRIVACY.md              # Location telemetry, privacy limits & DPDP compliance
├── LIMITATIONS.md                   # Prototype boundaries & commercial production checklist
├── package.json                     # Dependency manifests & build scripts
├── tsconfig.json                    # TypeScript compiler options
├── vite.config.ts                   # Vite bundler configuration
└── README.md                        # Platform documentation (this file)
```

---

## 🔒 Security, Privacy & Financial Integrity Model

1. **Escrow Separation:**
   - Security deposits are strictly held in escrow and never treated as operating income or owner payout.
   - Platform commission applies solely to rental fees (8% Free tier, 4% Pro tier).
2. **Access Control & RBAC:**
   - Route and component authorization prevents unauthorized users from accessing telemetry maps, dispute controls, or administrative settings.
3. **Hardware Privacy:**
   - Geolocation requires user permission via browser prompts (`navigator.geolocation`).
   - Telemetry automatically shuts down upon rental completion.
   - No continuous background tracking is claimed or performed.
4. **Data Persistence & Demo Integrity:**
   - Pre-seeded data persists in `localStorage` across page reloads.
   - A single click on **"Reset Demo Data"** restores the application to its clean demonstration state.

---

## 🌐 Public Deployment Configuration

When preparing NeighbourRent for production cloud hosting (e.g., Netlify, Vercel, Firebase Hosting, AWS Amplify):

### Environment Variables (.env)
Create a `.env` file in the project root:
```env
VITE_APP_NAME=NeighbourRent
VITE_APP_ENV=production
VITE_ENABLE_DEMO_MODE=false
VITE_FIREBASE_API_KEY=your_production_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_RAZORPAY_KEY_ID=rzp_live_your_key_id
```

### Static Hosting Routing (Single Page App)
Ensure all incoming routes redirect to `index.html`:
- **Netlify:** `_redirects` file with `/*  /index.html  200`
- **Vercel:** `vercel.json` rewrites: `[{ "source": "/(.*)", "destination": "/index.html" }]`

---

## 📄 License & Attribution
Designed and engineered for the **NeighbourRent Hyperlocal P2P Equipment Rental Platform**. All rights reserved. Available for demonstration, academic competition evaluation, and commercial prototype review.
