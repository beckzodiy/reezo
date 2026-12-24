/** Only the joiner may stay, because it is part of many emoji. */
const INVISIBLE = new RegExp("(?!\\u200d)[\\p{Cc}\\p{Cf}]", "gu");

/** One line of what somebody has typed, without anything that cannot be seen */
export const cleanText = (text: unknown, length: number): string =>
  typeof text !== "string"
    ? ""
    : text
        .replace(/\s+/g, " ")
        .replace(INVISIBLE, "")
        .trim()
        .slice(0, length);
