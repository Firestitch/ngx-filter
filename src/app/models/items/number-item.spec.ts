import { ItemType } from '../../enums/item-type.enum';
import { restoreItems } from '../../helpers/restore-items';
import { IFilterConfigNumberItem } from '../../interfaces/items/number.interface';

import { NumberItem } from './number-item';


function numberItem(config: Partial<IFilterConfigNumberItem> = {}): NumberItem {
  return new NumberItem({
    name: 'visitId',
    type: ItemType.Number,
    label: 'Visit ID',
    ...config,
  }, null);
}

function restored(params: Record<string, unknown>, config: Partial<IFilterConfigNumberItem> = {}): NumberItem {
  const item = numberItem(config);
  item.init(restoreItems(params, [item])[item.name]).subscribe();

  return item;
}

describe('NumberItem: a number box only ever sends a number', () => {

  it('should send a whole number as it was typed', () => {
    const item = numberItem({ decimals: false });
    item.value = '13289';

    expect(item.query).toEqual({ visitId: '13289' });
    expect(item.chips).toEqual([{ label: 'Visit ID', value: '13289' }]);
  });

  it('should drop letters saved before the box was a number, so the list is not refused', () => {
    const item = restored({ visitId: 'abc' }, { decimals: false });

    expect(item.hasValue).toBe(false);
    expect(item.query).toEqual({});
    expect(item.chips).toEqual([]);
  });

  it('should keep a whole number saved or in the address', () => {
    expect(restored({ visitId: '42' }, { decimals: false }).query).toEqual({ visitId: '42' });
  });

  it('should drop a value with a decimal point when decimals are off', () => {
    expect(restored({ visitId: '4.5' }, { decimals: false }).query).toEqual({});
  });

  it('should keep a decimal when decimals are on, which is the default', () => {
    expect(restored({ visitId: '4.5' }).query).toEqual({ visitId: '4.5' });
  });

  it('should drop what is left of a number that was never finished', () => {
    ['-', '.', '-.', ' ', ''].forEach((text) => {
      const item = numberItem();
      item.value = text;

      expect(item.hasValue).withContext(`'${text}'`).toBe(false);
    });
  });

  it('should tidy a point at either end', () => {
    const item = numberItem();

    item.value = '5.';
    expect(item.value).toBe('5');

    item.value = '-.5';
    expect(item.value).toBe('-0.5');
  });

  it('should keep a 0 and a negative number', () => {
    expect(restored({ visitId: '0' }, { decimals: false }).query).toEqual({ visitId: '0' });
    expect(restored({ visitId: '-3' }, { decimals: false }).query).toEqual({ visitId: '-3' });
  });

  it('should take a number default as text', () => {
    const item = numberItem({ default: 7 });
    item.init(undefined).subscribe();

    expect(item.value).toBe('7');
    expect(item.hasNonDefaultValue).toBe(false);
  });

  it('should show its affixes on the chip', () => {
    const item = numberItem({ prefix: '$', suffix: 'per year' });
    item.value = '50000';

    expect(item.chips).toEqual([{ label: 'Visit ID', value: '$50000 per year' }]);
  });
});
