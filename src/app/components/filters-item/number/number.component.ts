import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  input,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatFormField, MatLabel, MatPrefix, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { FsCommonModule } from '@firestitch/common';

import { FocusToItemDirective } from '../../../directives/focus-to-item.directive';
import { NumberInputDirective } from '../../../directives/number-input.directive';
import { NumberItem } from '../../../models/items/number-item';
import { BaseItemComponent } from '../base-item/base-item.component';


@Component({
  selector: 'filter-item-number',
  templateUrl: './number.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatFormField,
    MatLabel,
    MatPrefix,
    MatInput,
    FormsModule,
    FocusToItemDirective,
    NumberInputDirective,
    MatSuffix,
    FsCommonModule,
  ],
})
export class NumberComponent extends BaseItemComponent<NumberItem> implements OnDestroy {

  public autofocus = input<boolean>(false);
  public floatLabel = input<'auto' | 'always'>('auto');

  public ngOnDestroy(): void {
    if(this.triggerChangeOn === 'close' && !this._canceled) {
      this.item.value = this.value;
    }
  }

  public change() {
    if(this.triggerChangeOn === 'change') {
      this.item.value = this.value;
    }
  }

  public keyup(event: KeyboardEvent) {
    if(this.triggerChangeOn === 'close' && (event.key === 'Enter' || event.code === 'Tab')) {
      this.close();
    }
  }
}
