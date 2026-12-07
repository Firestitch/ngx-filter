const WHOLE_NUMBER = /^-?\d+$/;
const DECIMAL_NUMBER = /^-?(\d+\.?\d*|\.\d+)$/;


/**
 * A number filter's value: the number as text, ready for the query and the chip, or
 * undefined when there is no number to filter by. Anything else is dropped, never sent:
 * a value saved before the item was a number ('abc'), one typed into the address bar, a
 * lone '-' or '.' left in the box, and with decimals off any value with a decimal point.
 *
 * Kept as text rather than converted with Number(), so a long id never loses digits.
 * A trailing point is dropped ('5.' is 5) and a bare one gains its 0 ('.5' is 0.5).
 */
export function parseNumberValue(value: unknown, decimals: boolean): string | undefined {
  const text = typeof value === 'number' ? String(value) : value;

  if(typeof text !== 'string') {
    return undefined;
  }

  const trimmed = text.trim();

  if(!(decimals ? DECIMAL_NUMBER : WHOLE_NUMBER).test(trimmed)) {
    return undefined;
  }

  return trimmed
    .replace(/\.$/, '')
    .replace(/^(-?)\./, (point, sign) => `${sign}0.`);
}
