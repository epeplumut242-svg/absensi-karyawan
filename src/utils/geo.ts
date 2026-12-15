import { GeoPoint, OfficeSettings } from '../types';

const EARTH_RADIUS_METERS = 6371000;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Menghitung jarak antara dua titik koordinat (dalam meter) menggunakan rumus Haversine.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Format jarak agar mudah dibaca (meter atau kilometer).
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Membuat titik koordinat simulasi berdasarkan pengaturan kantor.
 */
export function createSimulatedPoint(
  office: OfficeSettings,
  mode: 'inside' | 'outside'
): GeoPoint {
  // 1 derajat latitude ~ 111.320 meter
  const targetDistance =
    mode === 'inside'
      ? Math.max(8, Math.min(Math.round(office.maxRadiusMeters * 0.32), 35))
      : Math.max(office.maxRadiusMeters + 165, 265);

  const latOffset = (targetDistance / 111320) * 0.72;
  const lngOffset = (targetDistance / (111320 * Math.cos(toRadians(office.latitude)))) * 0.69;

  const latitude = Number((office.latitude + latOffset).toFixed(6));
  const longitude = Number((office.longitude + lngOffset).toFixed(6));
  const distanceMeters = calculateDistanceMeters(
    latitude,
    longitude,
    office.latitude,
    office.longitude
  );

  return {
    latitude,
    longitude,
    accuracy: mode === 'inside' ? 12 : 18,
    distanceMeters,
    isSimulated: true,
    simulationMode: mode,
    addressLabel:
      mode === 'inside'
        ? `Area ${office.officeName} (Simulasi Dalam Radius)`
        : `Jl. Medan Merdeka Barat, Gambir (Simulasi Luar Radius)`,
  };
}

/**
 * Tautan Google Maps untuk koordinat tertentu.
 */
export function getGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}
