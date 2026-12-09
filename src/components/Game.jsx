import { useState, createContext, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Board, { createInitialBoard } from './Board';
import Keyboard from './Keyboard';
import { GameResult } from "./GameResult";
import { generateWordSet } from "./Words";
import { decodeSolution } from "../lib/encryption";
import { saveGameResult } from "../lib/statsApi";
import { evaluateGuess, keyboardStatuses } from "../lib/evaluate";
import { loadProgress, saveProgress } from "../lib/progress";

export const AppContext = createContext();

const ROWS = 6;
const STATUS_TEXT = ["not in the word", "in the word, wrong spot", "correct"];

// Spoken summary of a submitted guess, e.g. "CRANE: C correct, R not in the word, ...".
const describeGuess = (word, statuses) =>
  `${word}: ${word.split("").map((l, i) => `${l} ${STATUS_TEXT[statuses[i]]}`).join(", ")}.`;

const Game = ({ wordLength = 5, onWordLengthChange }) => {
  const navigate = useNavigate();
  // Today's saved game for this word length, if the player already started it.
  const [saved] = useState(() => loadProgress(wordLength));
  const [board, setBoard] = useState(() => {
    const initial = createInitialBoard(wordLength);
    saved?.guesses.forEach((word, row) => {
      if (row < ROWS) initial[row] = word.split("");
    });
    return initial;
  });
  const [currGuess, setCurrGuess] = useState(() => ({
    guess: Math.min(saved?.guesses.length ?? 0, ROWS),
    letterpos: 0,
  }));
  const [wordSet, setWordSet] = useState(new Set());
  const [correctWord, setCorrectWord] = useState("");
  const [showResult, setShowResult] = useState(true);
  const [message, setMessage] = useState("");
  // Screen-reader text: messages and the result of each guess (colours alone say nothing to them).
  const [announcement, setAnnouncement] = useState("");
  const [gameResult, setGameResult] = useState(() => ({
    gameOver: saved?.gameOver ?? false,
    guessedWord: saved?.guessedWord ?? false,
  }));
  // A game restored after a refresh was already counted in the stats.
  const statsSaved = useRef(saved?.gameOver ?? false);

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
    // Same text twice in a row isn't re-read, so vary it invisibly.
    setAnnouncement((prev) => (prev === text ? `${text}\u00a0` : text));
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(""), 1500);
  }, []);

  useEffect(() => () => clearTimeout(messageTimer.current), []);

  // Announce each new guess once it's been scored (not rows restored after a refresh).
  const announcedRows = useRef(null);
  useEffect(() => {
    if (!solution) return;
    if (announcedRows.current === null) {
      announcedRows.current = evaluations.length;
      return;
    }
    if (evaluations.length > announcedRows.current) {
      const row = evaluations.length - 1;
      setAnnouncement(describeGuess(board[row].join(""), evaluations[row]));
      announcedRows.current = evaluations.length;
    }
  }, [evaluations, board, solution]);

  useEffect(() => {
    if (gameResult.gameOver && !statsSaved.current) {
      statsSaved.current = true;
      saveGameResult(gameResult.guessedWord, currGuess.guess);
    }
  }, [gameResult.gameOver, gameResult.guessedWord, currGuess.guess]);

  // Keep today's guesses so a refresh restores the board instead of resetting it.
  useEffect(() => {
    if (currGuess.guess === 0) return;
    saveProgress(wordLength, {
      guesses: board.slice(0, currGuess.guess).map((row) => row.join("")),
      gameOver: gameResult.gameOver,
      guessedWord: gameResult.guessedWord,
    });
    // Only after a guess is submitted, not on every letter typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currGuess.guess, gameResult.gameOver, gameResult.guessedWord, wordLength]);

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
    <main className="wordle-game">
      <p className="sr-only" role="status">{announcement}</p>
      {message && <div className="toast" aria-hidden="true">{message}</div>}
      <div className="game-header">
        <h1>Daily Word Game</h1>
        <div className="nav-buttons">
          <button type="button" onClick={() => navigate('/login')} className="nav-btn">Stats</button>
          <button type="button" onClick={() => navigate('/')} className="nav-btn">Home</button>
        </div>
      </div>
      <div className="word-length-selector" role="group" aria-label="Word length">
        {[4, 5, 6].map((length) => (
          <button
            key={length}
            type="button"
            aria-pressed={wordLength === length}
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
            onClose={handleCloseResult}
            isVisible={showResult}
          />
        )}
      </AppContext.Provider>
    </main>
  );
};

export default Game;