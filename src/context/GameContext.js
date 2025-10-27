import React, { createContext, useContext, useState, useCallback } from 'react';
import gameApi from '../services/gameApi';

/**
 * GameContext - Manages global game state
 */
const GameContext = createContext();

export const GameProvider = ({ children }) => {
  // Session state
  const [playerName, setPlayerName] = useState(() => {
    return localStorage.getItem('qGuessr_playerName') || '';
  });

  // Game state
  const [currentLocation, setCurrentLocation] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Result state
  const [lastResult, setLastResult] = useState(null);
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false);

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);

  // Error state
  const [error, setError] = useState(null);

  /**
   * Start a new game session
   */
  const startGame = useCallback(async (name) => {
    if (!name || name.trim() === '') {
      setError('Please enter your name');
      return false;
    }

    const trimmedName = name.trim();
    setPlayerName(trimmedName);
    localStorage.setItem('qGuessr_playerName', trimmedName);
    setGameStarted(true);
    setError(null);

    // Fetch first location
    await fetchNextLocation();
    return true;
  }, []);

  /**
   * Fetch the next random location
   */
  const fetchNextLocation = useCallback(async () => {
    try {
      setIsLoadingLocation(true);
      setError(null);
      const location = await gameApi.getRandomLocation();
      setCurrentLocation(location);
      return location;
    } catch (err) {
      setError(`Failed to load location: ${err.message}`);
      return null;
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  /**
   * Submit a guess and calculate score
   */
  const submitGuess = useCallback(async (guessedLat, guessedLon) => {
    if (!playerName || !currentLocation) {
      setError('Game state is invalid');
      return null;
    }

    try {
      setIsSubmittingGuess(true);
      setError(null);

      const result = await gameApi.submitGuess(
        playerName,
        currentLocation.id,
        guessedLat,
        guessedLon
      );

      // Store the guessed coordinates in the result
      const resultWithGuess = {
        ...result,
        guessed_location: {
          latitude: guessedLat,
          longitude: guessedLon,
        },
      };

      setLastResult(resultWithGuess);
      return resultWithGuess;
    } catch (err) {
      setError(`Failed to submit guess: ${err.message}`);
      return null;
    } finally {
      setIsSubmittingGuess(false);
    }
  }, [playerName, currentLocation]);

  /**
   * Fetch the leaderboard
   */
  const fetchLeaderboard = useCallback(async () => {
    try {
      setIsLoadingLeaderboard(true);
      setError(null);
      const data = await gameApi.getLeaderboard();
      setLeaderboard(data);
      return data;
    } catch (err) {
      setError(`Failed to load leaderboard: ${err.message}`);
      return [];
    } finally {
      setIsLoadingLeaderboard(false);
    }
  }, []);

  /**
   * End current game and reset
   */
  const endGame = useCallback(() => {
    setGameStarted(false);
    setCurrentLocation(null);
    setLastResult(null);
    setError(null);
  }, []);

  /**
   * Clear error message
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    // Session
    playerName,
    setPlayerName,
    gameStarted,
    startGame,
    endGame,

    // Location
    currentLocation,
    isLoadingLocation,
    fetchNextLocation,

    // Guess
    lastResult,
    isSubmittingGuess,
    submitGuess,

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
