import { useState, createContext } from 'react';
import { useNavigate } from 'react-router-dom';

function CurrentDate() {
  const getFormattedDate = () => {
    const today = new Date();
    return today.toLocaleDateString();
  };

  const [currentDate] = useState(getFormattedDate());

  return <span>{currentDate}</span>;
}

export const AppContext = createContext();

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
        {/* Get today's date */}
        <p><CurrentDate /></p>
        <p>Created by{' '}
          <a
            href="https://sshrishti.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-oilers-orange hover:underline"
          >
            Shrishti
          </a>
        </p>
      </div>
    </div>
  );
};

export default Front;