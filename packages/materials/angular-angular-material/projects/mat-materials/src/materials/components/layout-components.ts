import '../../schema-adapt/register-schema-types';
import { Type } from '@angular/core';
import { MatAutocomplete } from '@angular/material/autocomplete';
import {
  MatDatepicker,
  MatDatepickerToggle,
  MatDateRangePicker,
} from '@angular/material/datepicker';
import { MatExpansionPanel, MatExpansionPanelHeader } from '@angular/material/expansion';
import { MatGridList, MatGridTile } from '@angular/material/grid-list';
import {
  MatActionList,
  MatList,
  MatListItem,
  MatListOption,
  MatNavList,
  MatSelectionList,
} from '@angular/material/list';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatStep, MatStepper } from '@angular/material/stepper';
import { MatTab, MatTabGroup, MatTabNavPanel } from '@angular/material/tabs';
import { MatTimepicker } from '@angular/material/timepicker';
import { MatToolbar } from '@angular/material/toolbar';
import { SchemaMatDateRangeInput } from '../../schema-adapt/dynamic-timing/schema-mat-date-range-input';
import { SchemaMatTabLink } from '../../schema-adapt/dynamic-crash/schema-mat-tab-link';
import { SchemaMatTabNav } from '../../schema-adapt/dynamic-crash/schema-mat-tab-nav';
import { SchemaMatTimepickerToggle } from '../../schema-adapt/dynamic-crash/schema-mat-timepicker-toggle';
import { matNativeElementComponentFactory, preferElementAttributeHost } from '../native-element';

/** plus：布局壳 + 导航 + 表单增强（Datepicker / Autocomplete / Stepper） */
export const layoutComponents: Record<string, Type<any>> = {
  MatToolbar,
  MatSidenavContainer,
  MatSidenav,
  MatSidenavContent,
  MatGridList,
  MatGridTile,
  MatList,
  MatListItem,
  MatNavList,
  MatActionList,
  MatSelectionList,
  MatListOption,
  MatAccordion: matNativeElementComponentFactory('mat-accordion'),
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle: matNativeElementComponentFactory('mat-panel-title'),
  MatExpansionPanelDescription: matNativeElementComponentFactory('mat-panel-description'),
  MatExpansionPanelActionRow: matNativeElementComponentFactory('mat-action-row'),
  MatTabs: MatTabGroup,
  MatTab,
  MatTabNav: SchemaMatTabNav,
  MatTabLink: preferElementAttributeHost(SchemaMatTabLink, 'a', 'mat-tab-link'),
  MatTabNavPanel,
  MatAutocomplete,
  MatDatepicker,
  MatDateRangeInput: SchemaMatDateRangeInput,
  MatDateRangePicker,
  MatDatepickerToggle,
  MatTimepicker,
  MatTimepickerToggle: SchemaMatTimepickerToggle,
  MatStepper,
  MatStep,
};

export const layoutModules: Record<string, Type<any>> = {};
