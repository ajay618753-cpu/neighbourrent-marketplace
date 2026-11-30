import { storageService } from './storageService';
import { LocationSession } from '../types';

export interface GeolocationResult {
  lat: number;
  lng: number;
  accuracy: number;
  address: string;
  isSimulated: boolean;
}

export class LocationService {
  /**
   * Request current foreground browser location with consent.
   * If denied or in local/desktop environment, falls back to simulated realistic location.
   */
  public static async requestCurrentLocation(city = 'Bhilai', locality = 'Sector 6'): Promise<GeolocationResult> {
    return new Promise((resolve) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy),
              address: `Live GPS Device Fix near ${locality}, ${city}`,
              isSimulated: false,
            });
          },
          (err) => {
            console.warn('Browser geolocation prompt dismissed or unavailable, using hyperlocal demo coordinates:', err.message);
            resolve(this.getSimulatedCoordinate(city, locality));
          },
          { enableHighAccuracy: true, timeout: 6000, maximumAge: 10000 }
        );
      } else {
        resolve(this.getSimulatedCoordinate(city, locality));
      }
    });
  }

  public static getSimulatedCoordinate(city = 'Bhilai', locality = 'Sector 6'): GeolocationResult {
    // Hyperlocal base coordinates for Chhattisgarh tri-city region
    const baseCoords: Record<string, { lat: number; lng: number }> = {
      Bhilai: { lat: 21.1938, lng: 81.3509 },
      Durg: { lat: 21.1904, lng: 81.2849 },
      Raipur: { lat: 21.2514, lng: 81.6296 },
    };

    const base = baseCoords[city] || baseCoords['Bhilai'];
    // Jitter slightly for realistic active movement
    const jitterLat = (Math.random() - 0.5) * 0.005;
    const jitterLng = (Math.random() - 0.5) * 0.005;

    return {
      lat: Number((base.lat + jitterLat).toFixed(5)),
      lng: Number((base.lng + jitterLng).toFixed(5)),
      accuracy: Math.floor(Math.random() * 10 + 8), // 8 - 18 meters
      address: `Near ${locality}, ${city}, Chhattisgarh`,
      isSimulated: true,
    };
  }

  /**
   * Update location session for an active booking
   */
  public static updateRentalLocation(bookingId: string, geo: GeolocationResult): LocationSession {
    return storageService.updateLocationSession(bookingId, geo.lat, geo.lng, geo.address, geo.accuracy);
  }

  /**
   * Check if location timestamp is stale (> 30 minutes)
   */
  public static isStale(lastUpdatedAt: string): boolean {
    const diffMs = Date.now() - new Date(lastUpdatedAt).getTime();
    return diffMs > 30 * 60 * 1000;
  }
}
