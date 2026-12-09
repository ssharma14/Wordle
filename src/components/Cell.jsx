import { useContext } from 'react';
import { AppContext } from "./Game";

const STATUS_CLASS = { 0: 'cell cell-wrong', 1: 'cell cell-close', 2: 'cell cell-correct' };
const STATUS_TEXT = { 0: 'not in the word', 1: 'in the word, wrong spot', 2: 'correct' };

const Cell = ({ letterpos, rowpos }) => {
  const { board, evaluations } = useContext(AppContext);

  const letter = board[rowpos][letterpos];
  // evaluations only has entries for rows that have been submitted.
  const status = evaluations[rowpos]?.[letterpos];
  const cellClass = letter && status !== undefined ? STATUS_CLASS[status] : 'cell cell-default';

  return (
    // The colour is the information, so spell it out for screen readers.
    <div
      className={cellClass}
      role="img"
      aria-label={
        !letter ? 'empty' : status !== undefined ? `${letter}, ${STATUS_TEXT[status]}` : letter
      }
    >
      {letter}
    </div>
  );
};

export default Cell;
