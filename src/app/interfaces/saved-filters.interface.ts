import { Observable } from 'rxjs';

import { KeyValue } from './external-params.interface';

export interface IFilterSavedFiltersConfig {
  load: FilterRemoteLoad;
  save: FilterRemoteSave;
  order?: FilterRemoteOrder;
  delete: FilterRemoteDelete;
  /**
   * The first saved filter in the order is the list's default, the one it applies when it
   * opens (the host applies it, by marking it `active` in `load`). The saved filters dialog
   * marks it Default, so reordering the saved filters is how a user picks theirs.
   */
  default?: boolean;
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
