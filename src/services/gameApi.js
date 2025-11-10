/**
 * Game API Service
 * Handles all communication with the backend API
 */

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001/api';

/**
 * Handle API errors consistently
 */
const handleError = (error) => {
  console.error('API Error:', error);
  const err = new Error(error.message || 'An error occurred');
  err.status = error.status || 500;
  throw err;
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

  // ===== NEW GAME MODE ENDPOINTS =====

  /**
   * Get available game modes
   * Returns: Array of { id, name, display_name, description }
   */
  getModes: async () => {
    return await fetchJson('/modes');
  },

  /**
   * Start a new game session
   * Params:
   *   playerName: string
   *   gameModeId: number (1 = essential_50, 2 = random)
   * Returns: { sessionId, location, roundNumber, sequence }
   */
  startSession: async (playerName, gameModeId) => {
    return await fetchJson('/session/start', {
      method: 'POST',
      body: JSON.stringify({
        playerName,
        gameModeId,
      }),
    });
  },

  /**
   * End a game session
   * Params:
   *   sessionId: string
   *   sessionToken: string (SECURITY: Authentication)
   *   csrfToken: string (SECURITY: CSRF protection)
   *   totalTimeSeconds: number
   * Returns: { success, stats }
   */
  endSession: async (sessionId, sessionToken, csrfToken, totalTimeSeconds) => {
    return await fetchJson(`/session/end/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify({
        sessionToken,
        csrfToken,
        totalTimeSeconds,
      }),
    });
  },

  /**
   * Get a random essential location (Essential 50 mode)
   * Returns: { id, name, image_url, difficulty }
   */
  getEssential50Location: async () => {
    return await fetchJson('/location/essential-50');
  },

  /**
   * Get a specific location by ID
   * Params:
   *   id: number - Location ID
   * Returns: { id, name, image_url, difficulty, latitude, longitude }
   */
  getLocationById: async (id) => {
    return await fetchJson(`/location/${id}`);
  },

  /**
   * Get a random location within campus bounds (Random mode)
   * Returns: { image_url }
   */
  getRandomBoundsLocation: async (sessionId = null, retryCount = 0, maxRetries = 3) => {
    try {
      const url = sessionId ? `/location/random-bounds?sessionId=${sessionId}` : '/location/random-bounds';
      return await fetchJson(url);
    } catch (error) {
      // If server couldn't find a valid Street View location, retry on client side
      if (error.status === 503 && retryCount < maxRetries) {
        console.log(`[RETRY] Server couldn't find valid Street View location, retrying (attempt ${retryCount + 1}/${maxRetries})...`);
        // Wait a short moment before retrying
        await new Promise(resolve => setTimeout(resolve, 500));
        return gameApi.getRandomBoundsLocation(sessionId, retryCount + 1, maxRetries);
      }
      throw error;
    }
  },

  /**
   * Submit a guess for a round
   * Params:
   *   sessionId: string
   *   sessionToken: string (SECURITY: Authentication)
   *   csrfToken: string (SECURITY: CSRF protection)
   *   guessedLat: number
   *   guessedLon: number
   *   locationId: number (for essential 50 mode)
   *   locationToken: string (SECURITY: Server-side coordinate identifier for random mode)
   *   timeSpentSeconds: number
   *   gameModeId: number
   * Returns: { success, roundNumber, score, baseScore, multiplier, actual_distance_meters, correct_location }
   */
  submitSessionGuess: async (sessionId, sessionToken, csrfToken, guessedLat, guessedLon, locationId, locationToken, timeSpentSeconds, gameModeId) => {
    return await fetchJson(`/session/${sessionId}/guess`, {
      method: 'POST',
      body: JSON.stringify({
        sessionToken,
        csrfToken,
        guessedLat,
        guessedLon,
        locationId,
        locationToken,
        timeSpentSeconds,
        gameModeId,
      }),
    });
  },

  /**
   * Get Essential 50 mode leaderboard
   * Returns: Array of { player_name, sessions_played, total_score, avg_distance, best_round, closest_guess, avg_time_seconds }
   */
  getEssential50Leaderboard: async () => {
    return await fetchJson('/leaderboard/essential-50');
  },

  /**
   * Get Random mode leaderboard
   * Returns: Array of { player_name, sessions_played, total_score, avg_distance, best_round, closest_guess, total_guesses }
   */
  getRandomLeaderboard: async () => {
    return await fetchJson('/leaderboard/random');
  },

  /**
   * Get player stats for a specific mode
   * Params:
   *   playerName: string
   *   gameModeId: number
   * Returns: { player_name, sessions_played, total_score, avg_distance, best_round, total_guesses }
   */
  getPlayerModeStats: async (playerName, gameModeId) => {
    return await fetchJson(`/player/${encodeURIComponent(playerName)}/stats/${gameModeId}`);
  },

  /**
   * Validate a player name against banned words list
   * Params:
   *   playerName: string
   * Returns: { isValid: boolean, message: string, bannedWord?: string }
   */
  validatePlayerName: async (playerName) => {
    return await fetchJson('/player/validate-name', {
      method: 'POST',
      body: JSON.stringify({
        playerName,
      }),
    });
  },
};

export default gameApi;
