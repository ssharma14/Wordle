// Tile statuses: 2 = right letter, right spot; 1 = in the word, wrong spot;
// 0 = not in the word (or all copies of it are already accounted for).
export const evaluateGuess = (guess, solution) => {
  const g = guess.toUpperCase();
  const s = solution.toUpperCase();
  const result = Array(g.length).fill(0);
  const remaining = {};

  // Exact matches first, counting the solution letters they don't use.
  for (let i = 0; i < g.length; i++) {
    if (g[i] === s[i]) {
      result[i] = 2;
    } else {
      remaining[s[i]] = (remaining[s[i]] || 0) + 1;
    }
  }

  // Then misplaced letters, but only as many times as the solution has them,
  // so guessing "PAPPY" against "APPLE" marks just one extra P yellow.
  for (let i = 0; i < g.length; i++) {
    if (result[i] !== 2 && remaining[g[i]] > 0) {
      result[i] = 1;
      remaining[g[i]] -= 1;
    }
  }

  return result;
};

// Best status seen for each letter across all submitted guesses.
export const keyboardStatuses = (rows, evaluations) => {
  const statuses = {};
  rows.forEach((row, r) => {
    row.forEach((letter, c) => {
      const status = evaluations[r][c];
      if (letter && (statuses[letter] === undefined || status > statuses[letter])) {
        statuses[letter] = status;
      }
    });
  });
  return statuses;
};
