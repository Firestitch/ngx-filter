
import type { FilterComponent } from '../../components/filter/filter.component';
import { withAffixes } from '../../helpers/with-affixes';
import {
  IFilterConfigTextItem,
} from '../../interfaces/items/text.interface';

import { BaseItem } from './base-item';


export class TextItem extends BaseItem<IFilterConfigTextItem> {

  public declare prefix: string;
  public declare suffix: string;

  constructor(
    itemConfig: IFilterConfigTextItem,
    protected _filter: FilterComponent,
  ) {
    super(itemConfig, _filter);
    this.prefix = itemConfig.prefix;
    this.suffix = itemConfig.suffix;
  }

  public static create(config: IFilterConfigTextItem, filter: FilterComponent) {
    return new TextItem(config, filter);
  }

  public get hasValue() {
    return this.value !== undefined && this.value !== null && this.value !== '';
  }

  public get query() {
    if(!this.hasValue) {
      return {};
    }

    const value = this.value;
    const name = this.name;
    const params = {};

    params[name] = value;

    return params;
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
}
