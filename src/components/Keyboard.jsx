import { useCallback, useEffect, useContext } from "react";
import Key from "./Key";
import { AppContext } from "./Game";

const KEYS_ROW_1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
const KEYS_ROW_2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
const KEYS_ROW_3 = ["Z", "X", "C", "V", "B", "N", "M"];

const ALL_KEYS = new Set([...KEYS_ROW_1, ...KEYS_ROW_2, ...KEYS_ROW_3]);

function Keyboard() {
  const { onSelectLetter, onEnter, onDelete } = useContext(AppContext);

  const handleKeyboard = useCallback(
    (event) => {
      if (event.key === "Enter") {
        onEnter();
      } else if (event.key === "Backspace") {
        onDelete();
      } else {
        const key = event.key.toUpperCase();
        if (ALL_KEYS.has(key)) {
          onSelectLetter(key);
        }
      }
    },
    [onSelectLetter, onEnter, onDelete]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyboard);
    return () => {
      document.removeEventListener("keydown", handleKeyboard);
    };
  }, [handleKeyboard]);

  return (
    <div id="keyboard">
      <div className="line1">
        {KEYS_ROW_1.map((key) => (
          <Key key={key} keyVal={key} />
        ))}
      </div>
      <div className="line2">
        {KEYS_ROW_2.map((key) => (
          <Key key={key} keyVal={key} />
        ))}
      </div>
      <div className="line3">
        <Key key="ENTER" keyVal="ENTER" bigKey />
        {KEYS_ROW_3.map((key) => (
          <Key key={key} keyVal={key} />
        ))}
        <Key key="DELETE" keyVal="DELETE" bigKey />
      </div>
    </div>
  );
}

export default Keyboard;