/**
 * Application Configuration
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
  TIMEOUT: 10000, // 10 seconds
};

// Queen's Campus Bounds (in degrees)
// These should match the backend validation
export const CAMPUS_BOUNDS = {
  north: 44.22983,
  south: 44.22240024654904,
  east: -76.49061,
  west: -76.50113,
};

/**
 * Validate if coordinates are within the campus bounds
 */
export const isCoordinateInBounds = (lat, lon) => {
  return (
    lat >= CAMPUS_BOUNDS.south &&
    lat <= CAMPUS_BOUNDS.north &&
    lon >= CAMPUS_BOUNDS.east &&
    lon <= CAMPUS_BOUNDS.west
  );
};

/**
 * Format distance for display
 */
export const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(2)}km`;
};

/**
 * Format score for display
 */
export const formatScore = (score) => {
  return Math.round(score).toLocaleString();
};

/**
 * Difficulty levels
 */
export const DIFFICULTY_LEVELS = {
  1: { label: 'Very Easy', color: '#2ecc71', multiplier: 2.0 },
  2: { label: 'Easy', color: '#27ae60', multiplier: 2.0 },
  3: { label: 'Easy', color: '#16a085', multiplier: 2.0 },
  4: { label: 'Medium', color: '#f39c12', multiplier: 1.0 },
  5: { label: 'Medium', color: '#e67e22', multiplier: 1.0 },
  6: { label: 'Medium', color: '#d35400', multiplier: 1.0 },
  7: { label: 'Medium', color: '#c0392b', multiplier: 1.0 },
  8: { label: 'Hard', color: '#e74c3c', multiplier: 0.5 },
  9: { label: 'Very Hard', color: '#c0392b', multiplier: 0.5 },
  10: { label: 'Extreme', color: '#8b0000', multiplier: 0.5 },
};

/**
 * Get difficulty info
 */
export const getDifficultyInfo = (difficulty) => {
  return DIFFICULTY_LEVELS[difficulty] || DIFFICULTY_LEVELS[5];
};
