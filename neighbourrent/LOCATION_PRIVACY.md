# NeighbourRent: Consent-Based Rental Location Telemetry & Privacy Safeguards

---

## 1. Architectural Philosophy: Transparency Over Surveillance

To protect expensive equipment (DSLR cameras, sound systems, lawnmowers) while maintaining strict respect for user privacy, NeighbourRent rejects surreptitious background tracking in favor of **purpose-specific, consent-based foreground location sharing**.

---

## 2. Seven Core Privacy Principles

1. **Affirmative, Granular Consent:**
   - Geolocation is only accessed after the renter confirms receiving the item and grants explicit permission in the application.
   - The permission dialog clearly states: *What is accessed, why it is needed, who can see it (only the contracting owner), and when it stops.*

2. **Foreground-Only Browser Operation:**
   - The web platform requests location fixes strictly via the standard W3C Geolocation API (`navigator.geolocation.getCurrentPosition`) while the web application is active in the user's foreground.
   - **No Hidden Background Tracking:** Standard web browsers do not support true continuous background GPS telemetry without active web workers or native mobile runtime permissions. NeighbourRent explicitly documents this honest boundary.

3. **Automatic Termination Upon Return:**
   - The instant both parties complete the return inspection and sign off on equipment condition, the active location session status transitions to `ended`. No further pings can be sent or requested.

4. **Revocability Without Hidden Penalty:**
   - The renter retains an uninhibited toggle on their dashboard to revoke location permission at any point. Revoking updates the session to `consentWithdrawn` and informs the owner that live fixes are paused.

5. **Strict Access Isolation:**
   - Only the specific owner of the rented equipment and platform administrators adjudicating an active dispute may view the authorized telemetry dashboard. Location coordinates are never published on public item listings.

6. **Non-Sale & Non-Commercialization:**
   - Rental location data is strictly used for equipment safety and return coordination. It is never sold, shared with ad networks, or used for behavioral profiling.

7. **Retention & Expungement:**
   - Precise coordinate fixes are retained only during the active booking lifecycle and are purged or fuzzified to general city level within 30 days of rental conclusion.

---

## 3. Important Physical & Technical Limitations

### Limitation 1: Smartphone GPS Fix $\neq$ Guaranteed Hardware Telemetry
The browser geolocation fix represents the position of the renter's smartphone, not a physical hardware tag embedded in the equipment. In case of separation (e.g., equipment left at an event hall while renter travels), the coordinates reflect the phone. For high-value equipment, NeighbourRent's future expansion roadmap includes optional hardware GPS tracker integrations (e.g., Apple AirTag or JioTag).

### Limitation 2: Signal Degeneration, Tunnels & Battery Depletion
If the renter enters a basement, drives through a tunnel, or turns off location services, GPS coordinates may become stale. The NeighbourRent map interface includes an automated **Stale Fix Indicator** if no new fix has arrived within 30 minutes.

---

## 4. Compliance with Indian Digital Personal Data Protection (DPDP) Act
NeighbourRent adheres to the core provisions of the Indian DPDP Act, 2023:
- **Notice & Consent:** Purpose-specific bilingual (English & Hindi) consent notices.
- **Data Minimisation:** Collecting only necessary approximate and coordinate fixes.
- **Right to Withdraw Consent:** Built-in 1-click revocation switch.
- **Purpose Limitation:** Geolocation data is used solely to protect equipment custody during the active rental window.
