import type { FilterComponent } from '../../components/filter/filter.component';
import { parseNumberValue } from '../../helpers/parse-number-value';
import { withAffixes } from '../../helpers/with-affixes';
import { IFilterConfigNumberItem } from '../../interfaces/items/number.interface';

import { BaseItem } from './base-item';


/**
 * A box that takes a number. Its value only ever holds a number, as text, or nothing: every
 * way in passes setValue (typing, a saved filter, the address, a default, a host setting
 * it), so a value that is not a number is dropped there rather than sent to the server.
 */
export class NumberItem extends BaseItem<IFilterConfigNumberItem> {

  public declare prefix: string;
  public declare suffix: string;
  public declare decimals: boolean;

  constructor(
    itemConfig: IFilterConfigNumberItem,
    protected _filter: FilterComponent,
  ) {
    super(itemConfig, _filter);
    this.prefix = itemConfig.prefix;
    this.suffix = itemConfig.suffix;
    this.decimals = itemConfig.decimals ?? true;
  }

  public static create(config: IFilterConfigNumberItem, filter: FilterComponent) {
    return new NumberItem(config, filter);
  }

  public get chips(): { name?: string, value: string, label: string }[] {
    if(!this.hasValue) {
      return [];
    }

    return [
      {
        value: withAffixes(this.value, this.prefix, this.suffix),
        label: this.label,
      },
    ];
  }

  public setValue(value: unknown, emitChange: boolean = true) {
    super.setValue(parseNumberValue(value, this.decimals), emitChange);
  }
}
