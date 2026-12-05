const EARTH_RADIUS_M = 6_371_000;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine distance between two WGS84 coordinates in meters.
 */
export function haversineDistanceM(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(EARTH_RADIUS_M * c);
}

export const DHAKA_CENTER = { lat: 23.7806, lng: 90.3992 } as const;

export const DHAKA_AREAS: { name: string; nameBn: string; lat: number; lng: number }[] = [
  { name: 'Mirpur 10', nameBn: 'মিরপুর ১০', lat: 23.8069, lng: 90.3687 },
  { name: 'Mohammadpur', nameBn: 'মোহাম্মদপুর', lat: 23.7662, lng: 90.3589 },
  { name: 'Dhanmondi', nameBn: 'ধানমন্ডি', lat: 23.7461, lng: 90.3742 },
  { name: 'Tejgaon', nameBn: 'তেজগাঁও', lat: 23.7598, lng: 90.3926 },
  { name: 'Jatrabari', nameBn: 'যাত্রাবাড়ী', lat: 23.7104, lng: 90.4354 },
  { name: 'Motijheel', nameBn: 'মতিঝিল', lat: 23.7330, lng: 90.4172 },
];

