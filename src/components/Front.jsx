import { useNavigate } from 'react-router-dom';

const Front = () => {
  const navigate = useNavigate();

  return (
    <main className="wordle-game">
      <h1>Daily Word Game</h1>
      <p>Get 6 chances to guess a 4-letter, 5-letter or 6-letter word</p>
      <div className="buttons">
        <button onClick={() => navigate('/login')}>Login</button>
        <button onClick={() => navigate('/play')}>Play</button>
      </div>

      <div className="footer">
        <p>{new Date().toLocaleDateString()}</p>
        <p>Created by{' '}
          <a href="https://sshrishti.com" target="_blank" rel="noopener noreferrer">
            Shrishti<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </main>
  );
};

export default Front;