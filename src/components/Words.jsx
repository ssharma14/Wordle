import { WORDS, WORDS_4, WORDS_6 } from "./wordle-bank";
import { encodeSolution } from "../lib/encryption";

const getWordsByLength = (length) => {
  switch (length) {
    case 4:
      return WORDS_4;
    case 6:
      return WORDS_6;
    case 5:
    default:
      return WORDS;
  }
};

export const generateWordSet = async (wordLength = 5) => {
  const words = getWordsByLength(wordLength);
  const wordSet = new Set(words);

  // same word all day, changes at midnight
  const dayIndex = Math.floor(Date.now() / 86400000) % words.length;

  return { wordSet, solution: encodeSolution(words[dayIndex]) };
};