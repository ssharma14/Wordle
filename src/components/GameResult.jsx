import { useContext, useEffect, useRef } from "react";
import { AppContext } from "./Game";
import { decodeSolution } from "../lib/encryption";

export const GameResult = ({ onClose, isVisible }) => {
  const { currGuess, gameResult, correctWord } = useContext(AppContext);
  const closeRef = useRef(null);

  // Move focus into the dialog when it opens, and let Escape close it.
  useEffect(() => {
    if (!isVisible) return;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      // The close button is the only control, so Tab stays on it while the dialog is open.
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className="gameResult">
      <div
        className="gameContent"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-result-title"
      >
        <button
          ref={closeRef}
          type="button"
          className="closeGame"
          onClick={onClose}
          aria-label="Close"
        >
          X
        </button>
        <div className="content">
          <h2 id="game-result-title">
            {gameResult.guessedWord
              ? "You Guessed the Word"
              : "You Failed to Guess the Word"}
          </h2>
          {gameResult.guessedWord ? (
            <p>You guessed in {currGuess.guess} attempts</p>
          ) : (
            <p className="correct-word-reveal">The word was: <strong>{decodeSolution(correctWord)}</strong></p>
          )}
          {gameResult.guessedWord && (
            <p className="correct-word-small">Word: {decodeSolution(correctWord)}</p>
          )}
        </div>
      </div>
    </div>
  );
};
