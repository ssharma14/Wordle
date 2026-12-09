import Cell from './Cell';

const ROWS = 6;

export const createInitialBoard = (cols = 5) =>
  Array.from({ length: ROWS }, () => Array(cols).fill(""));

function Board({ wordLength = 5 }) {
  return (
    <div className="board" role="group" aria-label="Game board">
      {Array.from({ length: ROWS }, (_, rowIndex) => (
        <div key={rowIndex} className="row" role="group" aria-label={`Guess ${rowIndex + 1}`}>
          {Array.from({ length: wordLength }, (_, colIndex) => (
            <Cell key={colIndex} letterpos={colIndex} rowpos={rowIndex} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default Board;