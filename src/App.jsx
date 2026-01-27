import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Game from "./components/Game";
import Front from "./components/Front";
import Login from "./components/Login";

const GameWrapper = () => {
  const [gameId, setGameId] = useState(1);
  const [wordLength, setWordLength] = useState(5);

  const startNewGame = useCallback(() => {
    setGameId((prev) => prev + 1);
  }, []);

  const handleWordLengthChange = useCallback((length) => {
    setWordLength(length);
    setGameId((prev) => prev + 1);
  }, []);

  return (
    <Game
      key={gameId}
      startNewGame={startNewGame}
      wordLength={wordLength}
      onWordLengthChange={handleWordLengthChange}
    />
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Front />} />
        <Route path="/login" element={<Login />} />
        <Route path="/play" element={<GameWrapper />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;