import { Observable } from 'rxjs';

import { KeyValue } from './external-params.interface';

export interface IFilterSavedFiltersConfig {
  load: FilterRemoteLoad;
  save: FilterRemoteSave;
  order?: FilterRemoteOrder;
  delete: FilterRemoteDelete;
  /**
   * The first saved filter in the order is the list's default: the filter applies it as it
   * opens, unless the address carries a value for one of its items (with `queryParam`), so a
   * link opens with the filters it carries. The saved filters dialog marks it Default, so
   * reordering the saved filters is how a user picks theirs.
   */
  default?: boolean;
  /**
   * Asked each time the filter opens, with `default` on: false opens it without the default
   * saved filter. For a page that builds a filter per view, so the default is applied to the
   * view the page opens on and not again when the user switches views. Not sent: applied.
   */
  applyDefault?: () => boolean;
  label?: {
    singular: string;
    plural: string;
    icon?: string;
  };
}

export interface IFilterSavedFilter {
  id?: string|number;
  name?: string;
  active?: boolean;
  filters?: KeyValue;
}

export type FilterRemoteLoad = () => Observable<IFilterSavedFilter[]>;
export type FilterRemoteSave = (savedFilter: IFilterSavedFilter) => Observable<IFilterSavedFilter>;
export type FilterRemoteOrder = (savedFilters: IFilterSavedFilter[]) => Observable<IFilterSavedFilter[]>;
export type FilterRemoteDelete = (savedFilter: IFilterSavedFilter) => Observable<IFilterSavedFilter>;
