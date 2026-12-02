import { useState, createContext, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Board, { createInitialBoard } from './Board';
import Keyboard from './Keyboard';
import { GameResult } from "./GameResult";
import { generateWordSet } from "./Words";
import { decodeSolution } from "../lib/encryption";
import { saveGameResult } from "../lib/statsApi";
import { evaluateGuess, keyboardStatuses } from "../lib/evaluate";

export const AppContext = createContext();

const ROWS = 6;

const Game = ({ startNewGame, wordLength = 5, onWordLengthChange }) => {
  const navigate = useNavigate();
  const [board, setBoard] = useState(() => createInitialBoard(wordLength));
  const [currGuess, setCurrGuess] = useState({ guess: 0, letterpos: 0 });
  const [wordSet, setWordSet] = useState(new Set());
  const [correctWord, setCorrectWord] = useState("");
  const [showResult, setShowResult] = useState(true);
  const [message, setMessage] = useState("");
  const [gameResult, setGameResult] = useState({
    gameOver: false,
    guessedWord: false,
  });
  const statsSaved = useRef(false);

  const solution = useMemo(
    () => (correctWord ? decodeSolution(correctWord).toUpperCase() : ""),
    [correctWord]
  );

  // Colours for submitted rows, worked out once per guess instead of per cell.
  const evaluations = useMemo(() => {
    if (!solution) return [];
    return board
      .slice(0, currGuess.guess)
      .map((row) => evaluateGuess(row.join(""), solution));
  }, [board, currGuess.guess, solution]);

  const keyStatuses = useMemo(
    () => keyboardStatuses(board.slice(0, evaluations.length), evaluations),
    [board, evaluations]
  );
  const messageTimer = useRef(null);

  useEffect(() => {
    generateWordSet(wordLength).then((words) => {
      setWordSet(words.wordSet);
      setCorrectWord(words.solution);
    });
  }, [wordLength]);

  const showMessage = useCallback((text) => {
    setMessage(text);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(""), 1500);
  }, []);

  useEffect(() => () => clearTimeout(messageTimer.current), []);

  useEffect(() => {
    if (gameResult.gameOver && !statsSaved.current) {
      statsSaved.current = true;
      saveGameResult(gameResult.guessedWord, currGuess.guess);
    }
  }, [gameResult.gameOver, gameResult.guessedWord, currGuess.guess]);

  const onEnter = useCallback(() => {
    if (gameResult.gameOver) return;
    if (currGuess.letterpos !== wordLength) {
      showMessage("Not enough letters");
      return;
    }

    let currWord = "";
    for (let i = 0; i < wordLength; i++) {
      currWord += board[currGuess.guess][i];
    }

    if (wordSet.has(currWord.toLowerCase())) {
      setCurrGuess({ guess: currGuess.guess + 1, letterpos: 0 });
    } else {
      showMessage("Not in word list");
      return;
    }

    if (currWord.toUpperCase() === solution) {
      setGameResult({ gameOver: true, guessedWord: true });
      setShowResult(true);
      return;
    }

    if (currGuess.guess === ROWS - 1) {
      setGameResult({ gameOver: true, guessedWord: false });
      setShowResult(true);
    }
  }, [board, currGuess, wordSet, solution, wordLength, gameResult.gameOver, showMessage]);

  const onDelete = useCallback(() => {
    if (gameResult.gameOver || currGuess.letterpos === 0) return;
    const newBoard = board.map((row) => [...row]);
    newBoard[currGuess.guess][currGuess.letterpos - 1] = "";
    setBoard(newBoard);
    setCurrGuess({ ...currGuess, letterpos: currGuess.letterpos - 1 });
  }, [board, currGuess, gameResult.gameOver]);

  const onSelectLetter = useCallback((keyVal) => {
    if (gameResult.gameOver || currGuess.letterpos >= wordLength) return;
    const newBoard = board.map((row) => [...row]);
    newBoard[currGuess.guess][currGuess.letterpos] = keyVal;
    setBoard(newBoard);
    setCurrGuess({ ...currGuess, letterpos: currGuess.letterpos + 1 });
  }, [board, currGuess, wordLength, gameResult.gameOver]);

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
    solution,
    evaluations,
    keyStatuses,
    gameResult,
    setGameResult,
    wordLength,
  }), [onSelectLetter, board, currGuess, onDelete, onEnter, correctWord, solution, evaluations, keyStatuses, gameResult, wordLength]);

  return (
    <div className="wordle-game">
      {message && <div className="toast">{message}</div>}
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