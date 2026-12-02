import { useContext } from 'react';
import { AppContext } from "./Game";

const STATUS_CLASS = { 0: 'cell cell-wrong', 1: 'cell cell-close', 2: 'cell cell-correct' };

const Cell = ({ letterpos, rowpos }) => {
  const { board, evaluations } = useContext(AppContext);

  const letter = board[rowpos][letterpos];
  // evaluations only has entries for rows that have been submitted.
  const status = evaluations[rowpos]?.[letterpos];
  const cellClass = letter && status !== undefined ? STATUS_CLASS[status] : 'cell cell-default';

  return (
    <div className={cellClass}>{letter}</div>
  );
};

export default Cell;
