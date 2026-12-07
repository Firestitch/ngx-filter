/**
 * A chip's value with the item's prefix and suffix around it, as the box shows them: a
 * one-character affix sits against the value ('$5', '5%'), a longer one a space apart
 * ('5 kg').
 */
export function withAffixes(value: unknown, prefix: string, suffix: string): string {
  let text = `${value}`;

  if(prefix) {
    text = `${prefix.length > 1 ? `${prefix} ` : prefix}${text}`;
  }

  if(suffix) {
    text = `${text}${suffix.length > 1 ? ` ${suffix}` : suffix}`;
  }

  return text;
}
