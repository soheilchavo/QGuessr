import './App.css';
import SettingsIcon from './SettingsIcon';
import FireIcon from './FireIcon';

function App() {
  return (
    <div className="App">
      <header className="header">
        <div className="logo">
          <span className="logo-text">Q-Guessr</span>
        </div>
        <div className="header-right">
          <div className="streak-count">
            <FireIcon />
            <span className="streak-number">7</span>
          </div>
          <button className="leaderboard-btn">Leaderboard</button>
          <button className="settings-btn">
            <SettingsIcon />
          </button>
        </div>
      </header>

      <div className="game-container">
        <div className="game-view">
          <div className="game-content">
            {/* Map/3D image will go here */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
