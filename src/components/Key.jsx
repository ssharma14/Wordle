import { useContext, useMemo, useCallback } from "react";
import { AppContext } from "./Game";

function Key({ keyVal, bigKey }) {
  const { onSelectLetter, onEnter, onDelete, letterStatus } = useContext(AppContext);

  const handleClick = useCallback(() => {
    if (keyVal === "ENTER") {
      onEnter();
    } else if (keyVal === "DELETE") {
      onDelete();
    } else {
      onSelectLetter(keyVal);
    }
  }, [keyVal, onEnter, onDelete, onSelectLetter]);

  const keyClass = useMemo(() => {
    let className = 'key';

    for (const [letter, status] of letterStatus) {
      if (letter === keyVal) {
        if (status === 2) {
          return className + " correct";
        } else if (status === 1) {
          className = className + " close";
        } else {
          className = className + " wrong";
        }
      }
    }

    return className;
  }, [keyVal, letterStatus]);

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