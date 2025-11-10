import React, { createContext, useContext, useState, useCallback } from 'react';
import gameApi from '../services/gameApi';

/**
 * GameContext - Manages global game state for both game modes
 */
const GameContext = createContext();

export const GameProvider = ({ children }) => {
  // ===== SESSION STATE =====
  const [playerName, setPlayerName] = useState(() => {
    return localStorage.getItem('qGuessr_playerName') || '';
  });

  // ===== GAME MODE STATE =====
  const [gameMode, setGameMode] = useState(null); // 1 = essential_50, 2 = random
  const [sessionId, setSessionId] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // ===== LOCATION STATE =====
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationSequence, setLocationSequence] = useState(null); // For Essential 50
  const [sequenceIndex, setSequenceIndex] = useState(0); // Track position in Essential 50 sequence
  const [roundNumber, setRoundNumber] = useState(0);
  const [playedLocationIds, setPlayedLocationIds] = useState(new Set());
  const [roundStartTime, setRoundStartTime] = useState(null);

  // ===== SESSION STATS =====
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [sessionScores, setSessionScores] = useState([]); // Array of round results

  // ===== RESULT STATE =====
  const [lastResult, setLastResult] = useState(null);
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false);

  // ===== LEADERBOARD STATE =====
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  // ===== ERROR STATE =====
  const [error, setError] = useState(null);

  /**
   * Select a game mode and start session
   */
  const selectGameMode = useCallback(async (name, modeId) => {
    if (!name || name.trim() === '') {
      setError('Please enter your name');
      return false;
    }

    const trimmedName = name.trim();

    try {
      setIsLoadingLocation(true);
      setError(null);

      // Start session on backend
      const sessionData = await gameApi.startSession(trimmedName, modeId);

      // Use the player name returned from backend (may be adjusted if duplicate exists)
      const finalPlayerName = sessionData.playerName || trimmedName;
      setPlayerName(finalPlayerName);
      localStorage.setItem('qGuessr_playerName', finalPlayerName);

      setGameMode(modeId);
      setSessionId(sessionData.sessionId);
      setRoundNumber(1);
      setSessionStartTime(new Date());
      setSessionScores([]);
      setPlayedLocationIds(new Set());

      // Store location sequence for Essential 50
      if (modeId === 1 && sessionData.sequence) {
        setLocationSequence(sessionData.sequence);
        setSequenceIndex(1); // Start at 1 since first location is set below
      } else {
        setSequenceIndex(0); // Reset sequence index for other modes
      }

      // Set first location
      setCurrentLocation(sessionData.location);
      setRoundStartTime(new Date());
      setGameStarted(true);

      return true;
    } catch (err) {
      setError(`Failed to start session: ${err.message}`);
      return false;
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  /**
   * End current game session
   */
  const endSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      const totalTimeSeconds = sessionStartTime
        ? Math.round((new Date() - sessionStartTime) / 1000)
        : 0;

      const endResult = await gameApi.endSession(sessionId, totalTimeSeconds);

      // Store final stats
      return endResult;
    } catch (err) {
      console.error('Failed to end session:', err);
      setError(`Failed to end session: ${err.message}`);
    }
  }, [sessionId, sessionStartTime]);

  /**
   * Fetch next location (for within-session navigation)
   */
  const fetchNextLocation = useCallback(async () => {
    try {
      setIsLoadingLocation(true);
      setError(null);

      let location;
      if (gameMode === 1) {
        // Essential 50: get next from predetermined sequence
        // Check if we've completed all 50 locations
        if (sequenceIndex >= 50) {
          // All 50 completed, end session and go to leaderboard
          console.log('Essential 50 completed! All 50 locations visited.');
          await endSession();
          return null;
        }

        // Get location from sequence
        if (!locationSequence || sequenceIndex >= locationSequence.length) {
          setError('Sequence data missing or corrupted');
          return null;
        }

        const nextLocationId = locationSequence[sequenceIndex].id;
        location = await gameApi.getLocationById(nextLocationId);

        // Update sequence index for next call
        setSequenceIndex(sequenceIndex + 1);
      } else if (gameMode === 2) {
        // Random: generate random location (with 80% chance to reuse cached ones)
        // Pass sessionId so server can avoid locations already used in this session
        location = await gameApi.getRandomBoundsLocation(sessionId);
      }

      setCurrentLocation(location);
      setRoundNumber(roundNumber + 1);
      setRoundStartTime(new Date());
      return location;
    } catch (err) {
      setError(`Failed to load location: ${err.message}`);
      return null;
    } finally {
      setIsLoadingLocation(false);
    }
  }, [gameMode, roundNumber, sessionId, sequenceIndex, locationSequence, endSession]);

  /**
   * Submit a guess for current round
   */
  const submitGuess = useCallback(async (guessedLat, guessedLon, actualLat = null, actualLon = null) => {
    if (!sessionId || !currentLocation) {
      setError('Game state is invalid');
      return null;
    }

    try {
      setIsSubmittingGuess(true);
      setError(null);

      // Calculate time spent on this round
      const timeSpentSeconds = roundStartTime
        ? Math.round((new Date() - roundStartTime) / 1000)
        : 0;

      // Submit guess
      const result = await gameApi.submitSessionGuess(
        sessionId,
        guessedLat,
        guessedLon,
        gameMode === 2 ? actualLat : null,
        gameMode === 2 ? actualLon : null,
        gameMode === 1 ? currentLocation.id : null,
        timeSpentSeconds,
        gameMode
      );

      // Add guess to session scores
      const resultWithGuess = {
        ...result,
        guessed_location: {
          latitude: guessedLat,
          longitude: guessedLon,
        },
        time_spent_seconds: timeSpentSeconds,
      };

      setSessionScores([...sessionScores, resultWithGuess]);
      setLastResult(resultWithGuess);
      setPlayedLocationIds(new Set([...playedLocationIds, currentLocation.id].filter(Boolean)));

      return resultWithGuess;
    } catch (err) {
      setError(`Failed to submit guess: ${err.message}`);
      return null;
    } finally {
      setIsSubmittingGuess(false);
    }
  }, [sessionId, currentLocation, roundStartTime, gameMode, sessionScores, playedLocationIds]);

  /**
   * Fetch leaderboard for current mode
   */
  const fetchLeaderboard = useCallback(async (modeId = gameMode) => {
    if (!modeId) return [];

    try {
      setIsLoadingLeaderboard(true);
      setError(null);

      let data;
      if (modeId === 1) {
        data = await gameApi.getEssential50Leaderboard();
      } else {
        data = await gameApi.getRandomLeaderboard();
      }

      setLeaderboard(data);
      return data;
    } catch (err) {
      setError(`Failed to load leaderboard: ${err.message}`);
      return [];
    } finally {
      setIsLoadingLeaderboard(false);
    }
  }, [gameMode]);

  /**
   * Switch between game modes (Random <-> Essential 50)
   */
  const switchGameMode = useCallback(async () => {
    if (!gameMode || !playerName) return;

    try {
      setIsLoadingLocation(true);
      setError(null);

      // End current session
      await endSession();

      // Switch to the other mode (1 = essential_50, 2 = random)
      const newModeId = gameMode === 1 ? 2 : 1;

      // Start new session with the other mode
      await selectGameMode(playerName, newModeId);
    } catch (err) {
      setError(`Failed to switch mode: ${err.message}`);
      console.error('Error switching game mode:', err);
    } finally {
      setIsLoadingLocation(false);
    }
  }, [gameMode, playerName, endSession, selectGameMode]);

  /**
   * Reset game to mode selection
   */
  const resetGame = useCallback(() => {
    setGameMode(null);
    setSessionId(null);
    setGameStarted(false);
    setCurrentLocation(null);
    setLocationSequence(null);
    setRoundNumber(0);
    setPlayedLocationIds(new Set());
    setRoundStartTime(null);
    setSessionStartTime(null);
    setSessionScores([]);
    setLastResult(null);
    setError(null);
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Clear/reset the round timer (when navigating away from game)
   */
  const clearRoundTimer = useCallback(() => {
    setRoundStartTime(null);
  }, []);

  const value = {
    // Session
    playerName,
    setPlayerName,

    // Game mode
    gameMode,
    sessionId,
    gameStarted,
    selectGameMode,
    switchGameMode,
    resetGame,

    // Location
    currentLocation,
    locationSequence,
    roundNumber,
    isLoadingLocation,
    fetchNextLocation,

    // Round tracking
    playedLocationIds,
    roundStartTime,
    clearRoundTimer,
    sessionStartTime,
    sessionScores,

    // Guess
    lastResult,
    isSubmittingGuess,
    submitGuess,
    endSession,

    // Leaderboard
    leaderboard,
    isLoadingLeaderboard,
    fetchLeaderboard,

    // Error
    error,
    clearError,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

/**
 * Hook to use the GameContext
 */
export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
