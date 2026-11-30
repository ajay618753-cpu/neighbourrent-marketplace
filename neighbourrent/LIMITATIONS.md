# NeighbourRent: Known Limitations & Commercial Launch Roadmap

This document provides a transparent, rigorous assessment of the functional boundaries of this BCA competition prototype and outlines the mandatory legal, technical, and regulatory requirements prior to commercial launch in India.

---

## 1. Prototype Scope vs. Commercial Reality

| Platform Feature | Demonstration Prototype (Current) | Commercial Launch Requirement |
|---|---|---|
| **Location Telemetry** | Foreground browser geolocation + simulated motion ping across Durg-Bhilai-Raipur. | Native Android/iOS application with explicit background location permissions and persistent foreground services. |
| **Hardware Tracking** | Relies on renter smartphone GPS fix. | Optional Bluetooth / LoRaWAN / Cellular hardware GPS tracker integration (e.g., JioTag, AirTag, OBD-II trackers). |
| **Payment & Escrow** | In-app simulated payment gateway (UPI, Card, NetBanking) with virtual deposit holding. | Integration with an RBI-licensed Payment Aggregator (Razorpay Route, Cashfree, or Stripe Connect India) with nodal escrow accounts. |
| **Legal Agreements** | Digitally formatted contract template with timestamped affirmative clicks. | Formal review by Indian legal counsel under the Indian Contract Act, 1872 and Information Technology Act, 2000 with optional Aadhaar eSign (DigiLocker / NSDL). |
| **Identity Verification** | Pre-verified sample personas and basic registration validation. | Government ID verification (DigiLocker / Aadhaar OTP verification via authorized KYC API partners) for commercial security. |
| **Notifications** | Real-time in-app notification center with unread badges. | Multi-channel dispatch via Twilio / Gupshup SMS, WhatsApp Business API, and automated transactional emails. |

---

## 2. Hardware GPS Tracker Expansion Architecture

For equipment valued above ₹50,000 (e.g., Cinema cameras, drones, heavy power generators), future commercial versions of NeighbourRent support an optional hardware tracking module:

```
[ Rented Equipment ] ──(BLE / Cellular)──► [ Hardware IoT Tracker ]
                                                    │
                                                    ▼
                                         [ MQTT Telemetry Broker ]
                                                    │
                                                    ▼
                                      [ NeighbourRent Cloud API ]
                                                    │
                                                    ▼
                                      [ Authorized Owner Dashboard ]
```

---

## 3. Disintermediation (Offline Bypass) Truthfulness
No peer-to-peer marketplace can claim to eliminate off-platform transactions entirely. NeighbourRent's strategy relies on **positive economic incentives**:
- Making Pro owner subscriptions economically superior to private leasing.
- Protecting the renter's deposit against arbitrary withholding.
- Providing unambiguous photographic proof of item condition at handover and return.
- Providing structured administrative dispute arbitration.
