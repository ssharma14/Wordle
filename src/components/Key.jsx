import { useContext, useCallback } from "react";
import { AppContext } from "./Game";

function Key({ keyVal, bigKey }) {
  const { onSelectLetter, onEnter, onDelete, keyStatuses } = useContext(AppContext);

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

  return (
    <div
      className={keyClass}
      id={bigKey ? "big" : undefined}
      onClick={handleClick}
    >
      {keyVal}
    </div>
  );
}

export default Key;