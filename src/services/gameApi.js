/**
 * Game API Service
 * Handles all communication with the backend API
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

/**
 * Handle API errors consistently
 */
const handleError = (error) => {
  console.error('API Error:', error);
  throw {
    message: error.message || 'An error occurred',
    status: error.status || 500,
  };
};

/**
 * Make a fetch request with error handling
 */
const fetchJson = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = new Error(`API Error: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Game API methods
 */
const gameApi = {
  /**
   * Get a random location
   * Returns: { id, name, image_url, image_filename, difficulty }
   */
  getRandomLocation: async () => {
    return await fetchJson('/location/random');
  },

  /**
   * Submit a guess for a location
   * Params:
   *   playerName: string - Player's name
   *   locationId: number - ID of the location being guessed
   *   guessedLat: number - Latitude of the guessed location
   *   guessedLon: number - Longitude of the guessed location
   *
   * Returns: {
   *   success: boolean,
   *   score: number,
   *   baseScore: number,
   *   multiplier: number,
   *   actual_distance_meters: number,
   *   correct_location: { id, name, latitude, longitude, difficulty },
   *   player_stats: { player_name, guesses, total_score }
   * }
   */
  submitGuess: async (playerName, locationId, guessedLat, guessedLon) => {
    return await fetchJson('/guess', {
      method: 'POST',
      body: JSON.stringify({
        player_name: playerName,
        location_id: locationId,
        guessed_lat: guessedLat,
        guessed_lon: guessedLon,
      }),
    });
  },

  /**
   * Get the leaderboard
   * Returns: Array of { player_name, guesses, total_score, avg_distance, best_guess, closest_guess }
   */
  getLeaderboard: async () => {
    return await fetchJson('/leaderboard');
  },

  /**
   * Get stats for a specific player
   * Returns: { player_name, total_score, guesses, avg_distance, best_score, recent_guesses }
   */
  getPlayerStats: async (playerName) => {
    return await fetchJson(`/player/${encodeURIComponent(playerName)}`);
  },

  /**
   * Get server statistics
   * Returns: { locations_count, total_guesses, unique_players }
   */
  getStats: async () => {
    return await fetchJson('/stats');
  },

  /**
   * Health check
   * Returns: { status, timestamp }
   */
  healthCheck: async () => {
    return await fetchJson('/health');
  },
};

export default gameApi;
