import { useState, createContext, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Board, { createInitialBoard } from './Board';
import Keyboard from './Keyboard';
import { GameResult } from "./GameResult";
import { generateWordSet } from "./Words";
import { decodeSolution } from "../lib/encryption";
import { saveGameResult } from "../lib/statsApi";

export const AppContext = createContext();

const ROWS = 6;

const Game = ({ startNewGame, wordLength = 5, onWordLengthChange }) => {
  const navigate = useNavigate();
  const [board, setBoard] = useState(() => createInitialBoard(wordLength));
  const [currGuess, setCurrGuess] = useState({ guess: 0, letterpos: 0 });
  const [wordSet, setWordSet] = useState(new Set());
  const [correctWord, setCorrectWord] = useState("");
  const [letterStatus, setLetterStatus] = useState([]);
  const [showResult, setShowResult] = useState(true);
  const [gameResult, setGameResult] = useState({
    gameOver: false,
    guessedWord: false,
  });
  const statsSaved = useRef(false);

  useEffect(() => {
    generateWordSet(wordLength).then((words) => {
      setWordSet(words.wordSet);
      setCorrectWord(words.todaysWord);
    });
  }, [wordLength]);

  // Save stats when game ends
  useEffect(() => {
    if (gameResult.gameOver && !statsSaved.current) {
      statsSaved.current = true;
      saveGameResult(gameResult.guessedWord, currGuess.guess).then((saved) => {
        if (saved) {
          console.log('Stats saved successfully');
        }
      });
    }
  }, [gameResult.gameOver, gameResult.guessedWord, currGuess.guess]);

  const onEnter = useCallback(() => {
    if (currGuess.letterpos !== wordLength) {
      alert("Not enough letters");
      return;
    }

    let currWord = "";
    for (let i = 0; i < wordLength; i++) {
      currWord += board[currGuess.guess][i];
    }

    if (wordSet.has(currWord.toLowerCase())) {
      setCurrGuess({ guess: currGuess.guess + 1, letterpos: 0 });
    } else {
      alert("Not in word list");
      return;
    }

    if (currWord.toLowerCase() === decodeSolution(correctWord)) {
      setGameResult({ gameOver: true, guessedWord: true });
      setShowResult(true);
      return;
    }

    if (currGuess.guess === ROWS - 1) {
      setGameResult({ gameOver: true, guessedWord: false });
      setShowResult(true);
    }
  }, [board, currGuess, wordSet, correctWord, wordLength]);

  const onDelete = useCallback(() => {
    if (currGuess.letterpos === 0) return;
    const newBoard = [...board];
    newBoard[currGuess.guess][currGuess.letterpos - 1] = "";
    setBoard(newBoard);
    setCurrGuess({ ...currGuess, letterpos: currGuess.letterpos - 1 });
  }, [board, currGuess]);

  const onSelectLetter = useCallback((keyVal) => {
    if (currGuess.letterpos >= wordLength) return;
    const newBoard = [...board];
    newBoard[currGuess.guess][currGuess.letterpos] = keyVal;
    setBoard(newBoard);
    setCurrGuess({ ...currGuess, letterpos: currGuess.letterpos + 1 });
  }, [board, currGuess, wordLength]);

  const handleCloseResult = useCallback(() => {
    setShowResult(false);
  }, []);

  const contextValue = useMemo(() => ({
    onSelectLetter,
    board,
    setBoard,
    currGuess,
    setCurrGuess,
    onDelete,
    onEnter,
    correctWord,
    letterStatus,
    setLetterStatus,
    gameResult,
    setGameResult,
    wordLength,
  }), [onSelectLetter, board, currGuess, onDelete, onEnter, correctWord, letterStatus, gameResult, wordLength]);

  return (
    <div className="wordle-game">
      <div className="game-header">
        <h1>Wordle</h1>
        <div className="nav-buttons">
          <button onClick={() => navigate('/login')} className="nav-btn">Stats</button>
          <button onClick={() => navigate('/')} className="nav-btn">Home</button>
        </div>
      </div>
      <div className="word-length-selector">
        {[4, 5, 6].map((length) => (
          <button
            key={length}
            className={`length-btn${wordLength === length ? ' active' : ''}`}
            onClick={() => onWordLengthChange(length)}
          >
            {length} Letters
          </button>
        ))}
      </div>
      <hr />
      <AppContext.Provider value={contextValue}>
        <div className="game">
          <Board wordLength={wordLength} />
        </div>
        <div className={`keyboard${gameResult.gameOver ? ' keyboardDisabled' : ''}`}>
          <Keyboard />
        </div>
        {gameResult.gameOver && (
          <GameResult
            onPlayAgain={startNewGame}
            onClose={handleCloseResult}
            isVisible={showResult}
          />
        )}
      </AppContext.Provider>
    </div>
  );
};

export default Game;