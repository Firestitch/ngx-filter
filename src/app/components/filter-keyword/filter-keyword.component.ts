import { AsyncPipe, NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatFormField, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

import { FsClearModule } from '@firestitch/clear';
import { FsCommonModule } from '@firestitch/common';
import { FsFormModule } from '@firestitch/form';

import { Observable, Subject } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { KeywordController } from '../../services/keyword-controller.service';


@Component({
  selector: 'fs-filter-keyword',
  styleUrls: ['./filter-keyword.component.scss'],
  templateUrl: './filter-keyword.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatFormField,
    NgClass,
    MatPrefix,
    MatIcon,
    MatInput,
    FormsModule,
    FsFormModule,
    FsClearModule,
    FsCommonModule,
    AsyncPipe,
  ],
})
export class FilterKeywordComponent implements OnInit, OnDestroy {

  @ViewChild('keywordMatInput', { read: MatInput })
  public keywordMatInput: MatInput;

  @Input() public autofocus = false;

  public keyword = '';

  private _destroyRef = inject(DestroyRef);
  private _destroy$ = new Subject<void>();
  private _keywordController = inject(KeywordController);
  private _cdRef = inject(ChangeDetectorRef);

  // The keyword item's own placeholder (placeholder in its config), else Search
  public get searchPlaceholder(): string {
    return this._keywordController.keywordItem?.placeholder || 'Search';
  }

  public get keywordVisible$(): Observable<boolean> {
    return this._keywordController.keywordVisible$;
  }

  public get keywordDisabled$(): Observable<boolean> {
    return this._keywordController.keywordDisabled$;
  }

  public get keywordFullWidth$(): Observable<boolean> {
    return this._keywordController.keywordFullWidth$;
  }

  public ngOnInit(): void {
    this._initAutoFocus();
    this._initKeyword();
  }

  public ngOnDestroy() {
    this._destroy$.next(null);
    this._destroy$.complete();
  }

  public focus() {
    this.keywordMatInput?.focus();
  }

  public show() {
    this._keywordController.show();
  }

  public hide() {
    this._keywordController.hide();
  }

  public clear(event = null) {
    if (event) {
      event.stopPropagation();
    }

    this.keyword = '';
  }

  public keywordChange(keyword) {
    this._keywordController.keywordItem.value = keyword;
  }

  private _initKeyword() {
    this._keywordController.keywordItem.value$
      .pipe(
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe((value) => {
        this.keyword = value;
        this._cdRef.detectChanges();
      });
  }

  private _initAutoFocus() {
    // Avoid ngChanges error
    setTimeout(() => {
      if (this.autofocus) {
        this.focus();
      }
    });
  }

}
