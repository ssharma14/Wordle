import { useContext } from "react";
import { AppContext } from "./Game";
import { decodeSolution } from "../lib/encryption";

export const GameResult = ({ onPlayAgain, onClose, isVisible }) => {
  const { currGuess, gameResult, correctWord } = useContext(AppContext);

  if (!isVisible) return null;

  return (
    <div className="gameResult">
      <div className="gameContent">
        <div className="closeGame" onClick={onClose}>X</div>
        <div className="content">
          <h3>
            {gameResult.guessedWord
              ? "You Correctly Guessed the Wordle"
              : "You Failed to Guess the Word"}
          </h3>
          {gameResult.guessedWord ? (
            <p>You guessed in {currGuess.guess} attempts</p>
          ) : (
            <p className="correct-word-reveal">The word was: <strong>{decodeSolution(correctWord)}</strong></p>
          )}
          {gameResult.guessedWord && (
            <p className="correct-word-small">Word: {decodeSolution(correctWord)}</p>
          )}
          <button className="bigbutton" onClick={onPlayAgain}>
            Play again
          </button>
        </div>
      </div>
    </div>
  );
};
