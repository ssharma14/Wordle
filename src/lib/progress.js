// Today's game for each word length is kept in localStorage, so a refresh
// brings back the same board instead of letting the player start again.

// The player's local date (the daily word also changes at local midnight).
const localDate = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const progressKey = (wordLength) => `wordle-progress-${localDate()}-${wordLength}`;

// Returns { guesses: ["ABOUT", ...], gameOver, guessedWord } or null.
export const loadProgress = (wordLength) => {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey(wordLength)));
    if (!saved || !Array.isArray(saved.guesses)) return null;
    const guesses = saved.guesses.filter(
      (g) => typeof g === "string" && g.length === wordLength
    );
    return {
      guesses,
      gameOver: Boolean(saved.gameOver),
      guessedWord: Boolean(saved.guessedWord),
    };
  } catch {
    return null;
  }
};

export const saveProgress = (wordLength, progress) => {
  try {
    // Drop earlier days so old entries don't pile up.
    const prefix = "wordle-progress-";
    const keep = progressKey(wordLength);
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix) && !k.includes(`-${localDate()}-`))
      .forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(keep, JSON.stringify(progress));
  } catch {
    // Storage full or blocked (private mode): the game still works, just not across refreshes.
  }
};
