// Map maths for matching alerts to a town.

/** Is the point inside the polygon? Ring is a list of [lat, lon]. */
export function pointInPolygon(lat: number, lon: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance in kilometres between two [lat, lon] points. */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Smallest distance in km from a point to any vertex of the polygons (rough "is it near"). */
export function nearestPolygonKm(lat: number, lon: number, polygons: [number, number][][]): number {
  let best = Infinity;
  for (const ring of polygons) {
    if (pointInPolygon(lat, lon, ring)) return 0;
    for (const [y, x] of ring) best = Math.min(best, distanceKm(lat, lon, y, x));
  }
  return best;
}
