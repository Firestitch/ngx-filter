import { Directive, ElementRef, inject, input } from '@angular/core';

import { sanitizeNumberText } from '../helpers/sanitize-number-text';


/**
 * Keeps a number box to what a number can hold: digits, a leading minus and, with decimals,
 * one decimal point. A letter typed is never let in; a paste, a drop or an autofill is
 * cleaned of whatever is not part of a number, and ngModel is told what is left. A phone
 * shows its number keypad.
 *
 * Not type="number": that box reports '' for anything it cannot read, so ngModel would never
 * see what was typed, and its spinner arrows sit where a suffix goes.
 */
@Directive({
  selector: 'input[fsFilterNumberInput]',
  standalone: true,
  host: {
    '[attr.inputmode]': 'decimals() ? "decimal" : "numeric"',
    '(beforeinput)': 'beforeInput($event)',
    '(input)': 'clean()',
  },
})
export class NumberInputDirective {

  // false takes whole numbers only
  public decimals = input<boolean>(true, { alias: 'fsFilterNumberInput' });

  private _element: HTMLInputElement = inject(ElementRef).nativeElement;

  public beforeInput(event: InputEvent): void {
    if(event.inputType !== 'insertText' || event.data === null) {
      return;
    }

    const value = this._element.value;
    const start = this._element.selectionStart ?? value.length;
    const end = this._element.selectionEnd ?? value.length;
    const typed = `${value.slice(0, start)}${event.data}${value.slice(end)}`;

    if(sanitizeNumberText(typed, this.decimals()) !== typed) {
      event.preventDefault();
    }
  }

  public clean(): void {
    const value = this._element.value;
    const text = sanitizeNumberText(value, this.decimals());

    if(text === value) {
      return;
    }

    // The caret stays after the characters it was after
    const caret = sanitizeNumberText(value.slice(0, this._element.selectionStart ?? value.length), this.decimals()).length;

    this._element.value = text;
    this._element.setSelectionRange(caret, caret);
    // ngModel may have read the uncleaned text from this same event: send it the clean text
    this._element.dispatchEvent(new Event('input'));
  }
}
