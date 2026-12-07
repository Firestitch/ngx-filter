import { sanitizeNumberText } from './sanitize-number-text';


describe('sanitizeNumberText: what a number box may hold while it is typed in', () => {

  it('should take out letters, spaces and separators', () => {
    expect(sanitizeNumberText('abc', false)).toBe('');
    expect(sanitizeNumberText('ID 13289', false)).toBe('13289');
    expect(sanitizeNumberText('1,234', true)).toBe('1234');
  });

  it('should keep a minus only as the first character', () => {
    expect(sanitizeNumberText('-12', false)).toBe('-12');
    expect(sanitizeNumberText('12-', false)).toBe('12');
    expect(sanitizeNumberText('--1', false)).toBe('-1');
  });

  it('should keep one decimal point, and none for whole numbers', () => {
    expect(sanitizeNumberText('1.2.3', true)).toBe('1.23');
    expect(sanitizeNumberText('1.5', false)).toBe('15');
    expect(sanitizeNumberText('.', true)).toBe('.');
  });

  it('should leave what is typed so far alone while it can still become a number', () => {
    ['-', '-.', '5.', '.5', '0'].forEach((text) => {
      expect(sanitizeNumberText(text, true)).toBe(text);
    });
  });

  it('should clean the text up to a caret to the start of the whole result', () => {
    const text = 'a1-b2.c3';
    const whole = sanitizeNumberText(text, true);

    for(let caret = 0; caret <= text.length; caret++) {
      expect(whole.startsWith(sanitizeNumberText(text.slice(0, caret), true))).toBe(true);
    }
  });
});
