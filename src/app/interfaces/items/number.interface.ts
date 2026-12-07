import { ItemType } from '../../enums/item-type.enum';

import { IFilterConfigBaseItem } from './base.interface';
import { IFilterItemWithPrefixSuffix } from './text.interface';


export interface IFilterConfigNumberItem
  extends IFilterConfigBaseItem<ItemType.Number>, IFilterItemWithPrefixSuffix {
  default?: string | number;
  placeholder?: string;
  // false takes whole numbers only (an id, a count): no decimal point can be typed, and a
  // value with one, saved or in the address, is dropped. Defaults to true.
  decimals?: boolean;
}
