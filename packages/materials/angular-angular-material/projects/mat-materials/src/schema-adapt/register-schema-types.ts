import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatDateRangeInput } from '@angular/material/datepicker';
import { MatFormField } from '@angular/material/form-field';
import { MatRadioGroup } from '@angular/material/radio';
import { MatSlider } from '@angular/material/slider';
import { MatTabLink, MatTabNav } from '@angular/material/tabs';
import { MatTimepickerInput, MatTimepickerToggle } from '@angular/material/timepicker';
import { MatTree, MatTreeNode } from '@angular/material/tree';
import {
  MatFooterRow,
  MatFooterRowDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
  MatTextColumn,
} from '@angular/material/table';
import { adoptStandaloneType } from './adopt-standalone-type';
import { SchemaMatFormField } from './dynamic-crash/schema-mat-form-field';
import { SchemaMatHeaderRowDef, SchemaMatFooterRowDef, SchemaMatRowDef } from './dynamic-crash/schema-mat-row-defs';
import { SchemaMatSlider } from './dynamic-crash/schema-mat-slider';
import { SchemaMatTabLink } from './dynamic-crash/schema-mat-tab-link';
import { SchemaMatTabNav } from './dynamic-crash/schema-mat-tab-nav';
import {
  installSchemaMatTimepickerInputHostGuard,
  SchemaMatTimepickerInput,
} from './dynamic-crash/schema-mat-timepicker-input';
import { SchemaMatTimepickerToggle } from './dynamic-crash/schema-mat-timepicker-toggle';
import { SchemaMatTextColumn } from './dynamic-crash/schema-mat-text-column';
import { SchemaMatDateRangeInput } from './dynamic-timing/schema-mat-date-range-input';
import { SchemaMatButtonToggle } from './dynamic-timing/schema-mat-button-toggle';
import { SchemaMatButtonToggleGroup } from './dynamic-timing/schema-mat-button-toggle-group';
import { installSchemaMatRadioGroupHostHeal, SchemaMatRadioGroup } from './dynamic-timing/schema-mat-radio-group';
import {
  SchemaMatFooterRow,
  SchemaMatHeaderRow,
  SchemaMatRow,
  SchemaMatTable,
} from './dynamic-timing/schema-mat-table';
import { SchemaMatTree } from './dynamic-timing/schema-mat-tree';
import { SchemaMatTreeNode } from './dynamic-timing/schema-mat-tree-node';

/**
 * Re-apply after ng-packagr assigns ɵcmp/ɵdir on decorated subclasses.
 * Empty subclasses get Ivy defs here (they have none of their own).
 */
adoptStandaloneType(SchemaMatSlider, MatSlider);
adoptStandaloneType(SchemaMatFormField, MatFormField);
adoptStandaloneType(SchemaMatButtonToggleGroup, MatButtonToggleGroup);
adoptStandaloneType(SchemaMatButtonToggle, MatButtonToggle);
adoptStandaloneType(SchemaMatRadioGroup, MatRadioGroup);
installSchemaMatRadioGroupHostHeal();
adoptStandaloneType(SchemaMatTable, MatTable);
adoptStandaloneType(SchemaMatHeaderRow, MatHeaderRow);
adoptStandaloneType(SchemaMatRow, MatRow);
adoptStandaloneType(SchemaMatFooterRow, MatFooterRow);
adoptStandaloneType(SchemaMatTextColumn, MatTextColumn);
adoptStandaloneType(SchemaMatTabLink, MatTabLink);
adoptStandaloneType(SchemaMatTabNav, MatTabNav);
adoptStandaloneType(SchemaMatTimepickerInput, MatTimepickerInput);
installSchemaMatTimepickerInputHostGuard();
adoptStandaloneType(SchemaMatTimepickerToggle, MatTimepickerToggle);
adoptStandaloneType(SchemaMatDateRangeInput, MatDateRangeInput);
adoptStandaloneType(SchemaMatTree, MatTree);
adoptStandaloneType(SchemaMatTreeNode, MatTreeNode);
adoptStandaloneType(SchemaMatHeaderRowDef, MatHeaderRowDef);
adoptStandaloneType(SchemaMatRowDef, MatRowDef);
adoptStandaloneType(SchemaMatFooterRowDef, MatFooterRowDef);
