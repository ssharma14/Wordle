import { useContext, useEffect, useMemo } from 'react';
import { AppContext } from "./Game";
import { decodeSolution } from "../lib/encryption";

const Cell = ({ letterpos, rowpos }) => {
  const { board, currGuess, correctWord, setLetterStatus } = useContext(AppContext);

  const letter = board[rowpos][letterpos];

  const status = useMemo(() => {
    if (!correctWord || letter === "") return -1;

    const decodedWord = decodeSolution(correctWord).toUpperCase();
    const isCorrect = decodedWord[letterpos] === letter;

    if (isCorrect) return 2;
    if (decodedWord.includes(letter)) return 1;
    return 0;
  }, [letter, letterpos, correctWord]);

  const cellClass = useMemo(() => {
    const isRevealed = currGuess.guess > rowpos;

    if (status === -1) return 'cell cell-default';
    if (!isRevealed) return 'cell cell-default';
    if (status === 0) return 'cell cell-wrong';
    if (status === 1) return 'cell cell-close';
    if (status === 2) return 'cell cell-correct';
    return 'cell cell-default';
  }, [status, currGuess.guess, rowpos]);

  useEffect(() => {
    if (currGuess.guess > rowpos && letter && (status === 0 || status === 1 || status === 2)) {
      setLetterStatus((prev) => [...prev, [letter, status]]);
    }
  }, [currGuess.guess, rowpos, letter, status, setLetterStatus]);

  return (
    <div className={cellClass}>{letter}</div>
  );
};

export default Cell;