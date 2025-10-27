import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { formatScore, formatDistance } from '../config';
import '../styles/LeaderboardScreen.css';

/**
 * LeaderboardScreen - Shows all players and their scores
 */
function LeaderboardScreen({ onBack }) {
  const { leaderboard, isLoadingLeaderboard, fetchLeaderboard, playerName } = useGame();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getMedalEmoji = (rank) => {
    if (rank === 0) return '🥇';
    if (rank === 1) return '🥈';
    if (rank === 2) return '🥉';
    return '';
  };

  const getCurrentPlayerRank = () => {
    return leaderboard.findIndex((p) => p.player_name === playerName);
  };

  const currentRank = getCurrentPlayerRank();

  return (
    <div className="leaderboard-screen">
      <div className="leaderboard-header">
        <h1>Leaderboard</h1>
        <p className="subtitle">Queen's Campus Guessr Champion</p>
      </div>

      {isLoadingLeaderboard ? (
        <div className="loading-state">
          <div className="loading-spinner-large"></div>
          <p>Loading leaderboard...</p>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="empty-state">
          <p>No scores yet. Start playing to appear on the leaderboard!</p>
        </div>
      ) : (
        <>
          {currentRank >= 0 && (
            <div className="player-highlight">
              <div className="highlight-content">
                <span className="highlight-label">Your Rank</span>
                <div className="highlight-rank">#{currentRank + 1}</div>
                <span className="highlight-score">
                  {formatScore(leaderboard[currentRank].total_score)} pts
                </span>
              </div>
            </div>
          )}

          <div className="leaderboard-container">
            <div className="leaderboard-table">
              <div className="table-header">
                <div className="col-rank">Rank</div>
                <div className="col-name">Player</div>
                <div className="col-score">Score</div>
                <div className="col-guesses">Guesses</div>
                <div className="col-distance">Avg Distance</div>
              </div>

              <div className="table-body">
                {leaderboard.map((player, index) => (
                  <div
                    key={player.player_name}
                    className={`table-row ${
                      player.player_name === playerName ? 'current-player' : ''
                    }`}
                  >
                    <div className="col-rank">
                      <span className="rank-badge">
                        {getMedalEmoji(index)}
                        {index + 1}
                      </span>
                    </div>
                    <div className="col-name">{player.player_name}</div>
                    <div className="col-score">
                      <span className="score-value">{formatScore(player.total_score)}</span>
                    </div>
                    <div className="col-guesses">{player.guesses}</div>
                    <div className="col-distance">
                      {formatDistance(Math.round(player.avg_distance))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="leaderboard-stats">
            <div className="stat-item">
              <span className="stat-label">Players</span>
              <span className="stat-value">{leaderboard.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Total Guesses</span>
              <span className="stat-value">
                {leaderboard.reduce((sum, p) => sum + p.guesses, 0)}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Leader</span>
              <span className="stat-value">{leaderboard[0]?.player_name || 'N/A'}</span>
            </div>
          </div>
        </>
      )}

      <div className="leaderboard-actions">
        <button className="btn-back" onClick={onBack}>
          Back to Game
        </button>
      </div>
    </div>
  );
}

export default LeaderboardScreen;
