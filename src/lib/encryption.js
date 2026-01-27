import Hashids from "hashids";
import { Buffer } from "buffer";

const hashids = new Hashids("Shrishti Sharma");

export const encodeSolution = (word) => {
  const hex = Buffer.from(word, "utf8").toString("hex");
  const hash = hashids.encodeHex(hex);
  return hash;
};

export const decodeSolution = (hash) => {
  const decodedHex = hashids.decodeHex(hash);
  const word = Buffer.from(decodedHex, "hex").toString("utf8");
  return word;
};