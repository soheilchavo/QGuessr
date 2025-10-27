/**
 * Coordinate utilities for Q-Guessr
 */

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in meters
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
};

/**
 * Format latitude for display
 */
export const formatLatitude = (lat, precision = 4) => {
  const direction = lat >= 0 ? 'N' : 'S';
  return `${Math.abs(lat).toFixed(precision)}° ${direction}`;
};

/**
 * Format longitude for display
 */
export const formatLongitude = (lon, precision = 4) => {
  const direction = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lon).toFixed(precision)}° ${direction}`;
};

/**
 * Format coordinates for display
 */
export const formatCoordinates = (lat, lon, precision = 4) => {
  return `${formatLatitude(lat, precision)}, ${formatLongitude(lon, precision)}`;
};

/**
 * Calculate bearing between two points (in degrees)
 */
export const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;

  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

  const bearing = Math.atan2(y, x) * (180 / Math.PI);
  return (bearing + 360) % 360; // Normalize to 0-360
};

/**
 * Get cardinal direction from bearing
 */
export const getCardinalDirection = (bearing) => {
  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index];
};

/**
 * Get direction from guess to correct location
 */
export const getGuessDirection = (guessLat, guessLon, correctLat, correctLon) => {
  const bearing = calculateBearing(guessLat, guessLon, correctLat, correctLon);
  const direction = getCardinalDirection(bearing);
  return { bearing, direction };
};
