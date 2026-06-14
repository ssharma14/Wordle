import { useNavigate } from 'react-router-dom';

const Front = () => {
  const navigate = useNavigate();

  return (
    <div className="wordle-game">
      <h1>Wordle</h1>
      <p>Get 6 chances to guess a 4-letter, 5-letter or 6-letter word</p>
      <div className="buttons">
        <button onClick={() => navigate('/login')}>Login</button>
        <button onClick={() => navigate('/play')}>Play</button>
      </div>

      <div className="footer">
        <p>{new Date().toLocaleDateString()}</p>
        <p>Created by{' '}
          <a href="https://sshrishti.com" target="_blank" rel="noopener noreferrer">
            Shrishti
          </a>
        </p>
      </div>
    </div>
  );
};

export default Front;