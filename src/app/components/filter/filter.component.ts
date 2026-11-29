import { AsyncPipe, NgClass, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  HostBinding,
  inject,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatIconAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { FsClearModule } from '@firestitch/clear';
import { FsFormModule } from '@firestitch/form';

import { combineLatest, fromEvent, interval, Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, shareReplay, takeUntil } from 'rxjs/operators';

import { ActionsController } from '../../classes/actions-controller';
import { FilterChipsPlacementDirective, FilterHeadingDirective } from '../../directives';
import { ISortingChangeEvent, KeyValue } from '../../interfaces';
import { FsFilterAction } from '../../interfaces/action.interface';
import {
  FilterConfig,
  IFilterConfigItem,
} from '../../interfaces/config.interface';
import { FsFilterConfig } from '../../models/filter-config';
import { BaseItem } from '../../models/items/base-item';
import { SortController } from '../../services';
import { FilterController } from '../../services/filter-controller.service';
import { FocusControllerService } from '../../services/focus-controller.service';
import { KeywordController } from '../../services/keyword-controller.service';
import { PersistanceController } from '../../services/persistance-controller.service';
import { QueryParamController } from '../../services/query-param-controller.service';
import { SavedFilterController } from '../../services/saved-filter-controller.service';
import { FsFilterActionsComponent } from '../actions/actions.component';
import { FsFilterChipsComponent } from '../filter-chips/filter-chips.component';
import { FilterKeywordComponent } from '../filter-keyword/filter-keyword.component';
import { FsFilterMenuComponent } from '../filter-menu/filter-menu.component';
import { FilterItemComponent } from '../filters-item';

import { FilterStatusBarDirective } from './../../directives/status-bar.directive';
import { FS_FILTER_CONFIG } from './../../injectors/filter-config';


@Component({
  selector: 'fs-filter',
  styleUrls: ['./filter.component.scss'],
  templateUrl: './filter.component.html',
  providers: [
    PersistanceController,
    QueryParamController,
    FocusControllerService,
    FilterController,
    SavedFilterController,
    ActionsController,
    KeywordController,
    SortController,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    NgTemplateOutlet,
    FilterItemComponent,
    NgClass,
    MatIcon,
    FormsModule,
    FsFormModule,
    FsClearModule,
    FsFilterChipsComponent,
    FsFilterActionsComponent,
    FsFilterMenuComponent,
    MatIconAnchor,
    MatTooltip,
    AsyncPipe,
    FilterKeywordComponent,
    FilterChipsPlacementDirective,
  ],
})
export class FilterComponent implements OnInit, OnDestroy {

  @ViewChild(FilterKeywordComponent)
  public keywordInput: FilterKeywordComponent;

  @ViewChild(FsFilterChipsComponent)
  public filterChips: FsFilterChipsComponent;
  
  @Input('config') public set setFilterConfig(value: FilterConfig) {
    this._filterConfig = value;
  }

  @Output() public closed = new EventEmitter<any>();
  @Output() public opened = new EventEmitter<any>();
  @Output() public ready = new EventEmitter<void>();

  @ContentChild(FilterStatusBarDirective)
  public statusBar: FilterStatusBarDirective;

  @ContentChild(FilterHeadingDirective, { read: TemplateRef })
  public headingTemplate: TemplateRef<any>;

  @ViewChild('reloadEl', { read: ElementRef })
  public reloadEl: ElementRef;

  @HostBinding('class.filters-open')
  public showFilterMenu = false;

  @HostBinding('class.window-desktop')
  public windowDesktop = false;

  @HostBinding('class.fs-filter')
  public fsFilterClass = true;

  private _config: FsFilterConfig;
  private _filterConfig: FilterConfig;
  private _destroy$ = new Subject<void>();
  private _defaultConfig = inject(FS_FILTER_CONFIG, { optional: true });
  private _zone = inject(NgZone);
  private _actionsController = inject(ActionsController);
  private _filterController = inject(FilterController);
  private _sortController = inject(SortController);
  private _savedFilterController = inject(SavedFilterController);
  private _keywordController = inject(KeywordController);
  private _inputsState$: Observable<{ keywordVisible: boolean; primaryFiltersVisible: boolean }>;

  constructor(
  ) {
    this._filterController.filter = this;
    this._updateWindowWidth();
    this._listenWindowResize();
  }

  public get queryParams(): KeyValue {
    return this._filterController.queryParam;
  }

  public get query(): KeyValue {
    return this._filterController.query;
  }

  public get values(): KeyValue {
    return this._filterController.values;
  }

  /**
   *
   * Do update value of some field
   *
   * @param values - values for update
   *
   * To update text value just pass new text value
   *
   * public updateSelectValue(val) {
   *   this.filterEl.updateValues({ keyword: val });
   * }
   *
   * To update select or observable select you could pass suitable value
   *
   * public updateSelectValue(val: number) {
   *   this.filterEl.updateValues({ simple_select: val }, { observable_select: val });
   * }
   *
   * To update checkbox value just pass true/false as value
   *
   * public updateCheckox(val: boolean) {
   *   this.filterEl.updateValues({ checkbox: val });
   * }
   *
   * To update range value just pass object with min&max object or just with one of targets
   *
   * Ex.: { min: 10, max 15 }, { min: 5 }, { max 5 }
   *
   * public updateRange(val) {
   *   this.filterEl.updateValues({ range: val });
   * }
   *
   * To update autocomplete just pass object with name/value fields
   *
   * Ex.: { name: 'John Doe', value: 1 }
   *
   * public updateAutocomplete(val) {
   *   this.filterEl.updateValues({ autocomplete_user_id: val });
   * }
   *
   * To update autocompletechips just pass:
   *
   * 1) object with name/value fields - will be appended to existing set of values
   *
   * { name: 'John Doe', value: 1 }
   *
   * 2) array of objects - will be appended to existing set of values
   *
   * [{ name: 'John Doe', value: 1 }, { name: 'Darya Filipova', value: 2 }]
   *
   * 3) null - clear existing set of values
   *
   * public updateAutocomplete(val) {
   *   this.filterEl.updateValues({ autocompletechips_user_id: val });
   * }
   *
   */
  public set values(values) {
    this._filterController.values = values;
  }

  public get config(): FsFilterConfig {
    return this._config;
  }

  public get items(): BaseItem<IFilterConfigItem>[] {
    return this._filterController.items;
  }

  public get primaryItems(): BaseItem<IFilterConfigItem>[] {
    return this.items.filter((item) => item.primary);
  }

  // The filters button holds Reset, so it shows whenever the filter has any item,
  // the keyword search included, even with no filter to list in its flyout.
  public get hasFilterItems(): boolean {
    return this.items.length > 0;
  }

  public get autoReloadTooltip(): string {
    const { enabled, seconds } = this.config.autoReload;
    if (!enabled) {
      return 'Auto reload off';
    }

    return seconds === 1 ? 'Reloading every second' : `Reloading every ${seconds} seconds`;
  }

  public change() {
    this._filterController.change();
  }

  public get hasHeading(): boolean {
    return !!this.headingTemplate || !!this.config.heading || !!this.config.subheading;
  }

  public get keywordVisible$(): Observable<boolean> {
    return this._keywordController.keywordVisible$;
  }

  public get keywordFullWidth$(): Observable<boolean> {
    return this._keywordController.keywordFullWidth$;
  }

  public get headingVisible$(): Observable<boolean> {
    return of(this.hasHeading);
  }

  public get primaryFiltersVisible$(): Observable<boolean> {
    return this._filterController.itemsState$
      .pipe(
        map((items) => items.some((item) => item.visible && item.primary && !item.isTypeKeyword)),
        distinctUntilChanged(),
      );
  }

  public get chipVisible$(): Observable<boolean> {
    return this._filterController.chipVisible$;
  }

  public get inputsState$(): Observable<{ keywordVisible: boolean; primaryFiltersVisible: boolean }> {
    if (!this._inputsState$) {
      this._inputsState$ = combineLatest({
        keywordVisible: this.keywordVisible$,
        primaryFiltersVisible: this.primaryFiltersVisible$,
      })
        .pipe(
          shareReplay({ bufferSize: 1, refCount: true }),
        );
    }

    return this._inputsState$;
  }

  /**
   * Layout mode the filter renders in:
   *   inputs  — keyword and/or primary filters present (full toolbar row)
   *   heading — no inputs, but a heading is configured (heading aligned with actions)
   *   chips   — no inputs, no heading (chips aligned with actions)
   */
  public get layout$(): Observable<'inputs' | 'heading' | 'chips'> {
    return this.inputsState$
      .pipe(
        map(({ keywordVisible, primaryFiltersVisible }): 'inputs' | 'heading' | 'chips' => {
          if (keywordVisible || primaryFiltersVisible) {
            return 'inputs';
          }

          return this.hasHeading ? 'heading' : 'chips';
        }),
        distinctUntilChanged(),
      );
  }

  public get actionsVisible$() {
    return this._actionsController.visible$;
  }

  public get actions$() {
    return this._actionsController.actions$;
  }

  public get menuActions$() {
    return this._actionsController.menuActions$;
  }

  public get savedFilterController(): SavedFilterController {
    return this._savedFilterController;
  }

  public get sortController(): SortController {
    return this._sortController;
  }

  public ngOnInit() {
    const config = {
      ...(this._defaultConfig || {}),
      ...this._filterConfig,
    };

    this._config = new FsFilterConfig(config);
    this._actionsController.setConfig(this.config);

    this._initItems();
    this._initAutoReload();
  }

  public ngOnDestroy() {
    this._destroy$.next(null);
    this._destroy$.complete();
  }

  public focus() {
    this.keywordInput?.focus();
  }

  public updateSort(sort: ISortingChangeEvent, emitChange: boolean = true) {
    this._sortController.updateSort(sort, emitChange);
  }

  public disableFilters() {
    this._filterController.disableFilters();
  }

  public enableFilters() {
    this._filterController.enableFilters();
  }

  public get itemValues(): any[] {
    return this.items
      .map((item) => item.value);
  }

  public get nonEmptyItemValues(): any[] {
    return this.items
      .filter((item) => item.value !== undefined)
      .map((item) => item.value);
  }

  public get hasItemValues(): boolean {
    return this.items
      .some((item) => item.value !== undefined);
  }

  public getItemValue(name: string) {
    const item = this.items
      .find((_item) => _item.name === name);

    return item?.value;
  }

  public showItem(name: string) {
    this.getItem(name)?.show();
  }

  public hideItem(name: string) {
    this.getItem(name)?.hide();
  }

  public clearItem(name: string) {
    const item = this.getItem(name);

    if (!item) {
      return;
    }

    item.clear();
  }

  public clear(event = null) {
    if (event) {
      event.stopPropagation();
    }

    this._filterController.filtersClear();

    if (this.config.clear) {
      this.config.clear();
    }

    this.keywordInput?.clear();
  }

  public reload(event = null) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const el = this.reloadEl?.nativeElement;

    if(el) {
      el.style.transition = 'all 0.75s 0.0s';
      el.style.transform = 'rotate(360deg)';

      setTimeout(() => {
        el.style.transition = null;
        el.style.transform = null;
      }, 1000);
    }

    if (typeof this.config.reload === 'function') {
      this.config.reload(this.query, this._sortController.getSort());
    } else {
      this.change();
    }
  }

  public getItem(name): BaseItem<any> {
    return this.items
      .find((item) => item.name === name);
  }

  /**
   * @deprecated Use item(name).value$ instead
   */
  public getItemValueChange$(name: string) {
    return this.getItem(name).value$;
  }

  /**
   * Update filter actions config
   *
   * @param actions
   */
  public updateActions(actions: FsFilterAction[]): void {
    this._actionsController.initActions(actions);
  }

  /**
   * Show "Keyword" field if it present
   */
  public showKeywordField(): void {
    this._keywordController.show();
  }

  /**
   * Hide "Keyword" field if it present
   */
  public hideKeywordField(): void {
    this._keywordController.hide();
  }

  /**
   * Go through actions and check show() callback and update visible actions
   */
  public updateActionsVisibility(): void {
    this._actionsController.updateActionsVisibility();
  }

  /**
   * Go through actions and check disabled() callback and update disabled state
   */
  public updateDisabledState(): void {
    this._actionsController.updateDisabledState();
  }

  private _updateWindowWidth() {
    this.windowDesktop = window.innerWidth > 1200;
  }

  private _listenWindowResize() {
    this._zone.runOutsideAngular(() => {
      fromEvent(window, 'resize')
        .pipe(
          debounceTime(100),
          takeUntil(this._destroy$),
        )
        .subscribe(() => {
          this._zone.run(() => {
            this._updateWindowWidth();
          });
        });
    });
  }

  private _initItems() {
    this._filterController.init(this.config);
  }

  private _initAutoReload() {
    if(this.config.autoReload) {
      interval(this.config.autoReload.seconds * 1000)
        .pipe(
          filter(() => this.config.autoReload.enabled),
          takeUntil(this._destroy$),
        )
        .subscribe(() => {
          this.reload(null);
        });
    }
  }
}
