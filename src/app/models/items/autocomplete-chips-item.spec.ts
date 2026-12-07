import { ItemType } from '../../enums/item-type.enum';

import { AutocompleteChipsItem } from './autocomplete-chips-item';


function chipsItem(selected: { name: string, value: string | number }[], exclude = false): AutocompleteChipsItem {
  const item = new AutocompleteChipsItem({
    name: 'reported',
    type: ItemType.AutoCompleteChips,
    label: 'Reported',
    values: () => [],
    exclude: exclude ? {} : undefined,
  }, null);
  item.setValue(exclude ? { exclude: true, selected } : selected, false);

  return item;
}

describe('AutocompleteChipsItem', () => {

  it('should keep a 0 pick in the query and the query param', () => {
    const item = chipsItem([{ name: 'No', value: 0 }]);

    expect(item.query).toEqual({ reported: '0' });
    expect(item.queryParam).toEqual({ reported: '0:No' });
  });

  it('should keep a 0 pick beside the others', () => {
    expect(chipsItem([{ name: 'Yes', value: 1 }, { name: 'No', value: 0 }]).query).toEqual({ reported: '1,0' });
  });

  it('should keep a 0 pick left out', () => {
    expect(chipsItem([{ name: 'No', value: 0 }], true).query).toEqual({ excludeReported: '0' });
  });

  it('should leave out a pick with no value', () => {
    expect(chipsItem([{ name: 'Yes', value: 1 }, { name: 'None', value: null }]).query).toEqual({ reported: '1' });
  });

});
