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
  const randomWord = words[Math.floor(Math.random() * words.length)];
  const todaysWord = encodeSolution(randomWord);

  return { wordSet, todaysWord };
};