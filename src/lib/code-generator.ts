import { customAlphabet } from 'nanoid';

// Alfabeto sem caracteres ambiguos ou especiais para URLs limpas
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const CODE_LENGTH = 7;

const nanoid = customAlphabet(ALPHABET, CODE_LENGTH);

export function generateShortCode(): string {
  return nanoid();
}