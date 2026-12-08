import { randomBytes } from "crypto";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

export const CHECKIN_CODE_REGEX = /^[A-Z2-9]{6}$/;

export function normalizeCode(input: string): string {
  return input.replace(/\s+/g, "").trim().toUpperCase();
}

export function generateCheckInCode(): string {
  const bytes = randomBytes(CODE_LENGTH);
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

