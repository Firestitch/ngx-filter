/**
 * What a number box may hold while it is being typed in: digits, a minus as its first
 * character and, when decimals are allowed, one decimal point. Everything else is taken
 * out, so a paste of 'ID 13289' leaves '13289' and a paste of 'abc' leaves nothing.
 *
 * Reads left to right and decides each character by what was kept before it, so the text
 * up to a caret sanitizes to the start of the whole text's result (the caret's new place).
 */
export function sanitizeNumberText(text: string, decimals: boolean): string {
  let result = '';

  for (const char of text) {
    const isDigit = char >= '0' && char <= '9';
    const isLeadingMinus = char === '-' && result === '';
    const isFirstPoint = char === '.' && decimals && !result.includes('.');

    if (isDigit || isLeadingMinus || isFirstPoint) {
      result += char;
    }
  }

  return result;
}
