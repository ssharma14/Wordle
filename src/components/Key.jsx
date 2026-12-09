import { useContext, useCallback } from "react";
import { AppContext } from "./Game";

function Key({ keyVal, bigKey }) {
  const { onSelectLetter, onEnter, onDelete, keyStatuses, gameResult } = useContext(AppContext);

  const handleClick = useCallback(() => {
    if (keyVal === "ENTER") {
      onEnter();
    } else if (keyVal === "DELETE") {
      onDelete();
    } else {
      onSelectLetter(keyVal);
    }
  }, [keyVal, onEnter, onDelete, onSelectLetter]);

  const status = keyStatuses[keyVal];
  const keyClass = status === undefined ? "key" : `key ${["wrong", "close", "correct"][status]}`;

  const statusText = ["not in the word", "in the word, wrong spot", "correct"][status];

  return (
    <button
      type="button"
      className={keyClass}
      id={bigKey ? "big" : undefined}
      onClick={handleClick}
      disabled={gameResult.gameOver}
      aria-label={statusText ? `${keyVal}, ${statusText}` : undefined}
    >
      {keyVal}
    </button>
  );
}

export default Key;