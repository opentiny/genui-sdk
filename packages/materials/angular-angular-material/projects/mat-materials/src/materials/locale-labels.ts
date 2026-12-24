import type { MatDatepickerIntl } from '@angular/material/datepicker';
import type { MatPaginatorIntl } from '@angular/material/paginator';
import type { MatStepperIntl } from '@angular/material/stepper';

interface MatLocaleLabels {
  openTimepickerLabel: string;
  paginator: Omit<MatPaginatorIntl, 'changes'>;
  datepicker: Omit<MatDatepickerIntl, 'changes' | 'formatYearRange'>;
  stepper: Omit<MatStepperIntl, 'changes'>;
}

// 保留 MatPaginator 对空列表、末页和越界页的处理，只替换范围与总数之间的文案。
function rangeLabel(separator: string): MatPaginatorIntl['getRangeLabel'] {
  return (page, pageSize, length) => {
    if (length === 0 || pageSize === 0) {
      return `0${separator}${length}`;
    }
    const start = page * pageSize;
    const end = start < length ? Math.min(start + pageSize, length) : start + pageSize;
    return `${start + 1} – ${end}${separator}${Math.max(length, 0)}`;
  };
}

export const labels = {
  zh_CN: {
    openTimepickerLabel: '打开时间选择器',
    paginator: {
      itemsPerPageLabel: '每页条数：',
      nextPageLabel: '下一页',
      previousPageLabel: '上一页',
      firstPageLabel: '首页',
      lastPageLabel: '末页',
      getRangeLabel: rangeLabel(' / '),
    },
    datepicker: {
      calendarLabel: '日历',
      openCalendarLabel: '打开日历',
      closeCalendarLabel: '关闭日历',
      prevMonthLabel: '上个月',
      nextMonthLabel: '下个月',
      prevYearLabel: '上一年',
      nextYearLabel: '下一年',
      prevMultiYearLabel: '前 24 年',
      nextMultiYearLabel: '后 24 年',
      switchToMonthViewLabel: '选择日期',
      switchToMultiYearViewLabel: '选择年月',
      startDateLabel: '开始日期',
      endDateLabel: '结束日期',
      comparisonDateLabel: '对比范围',
      formatYearRangeLabel: (start, end) => `${start} 至 ${end}`,
    },
    stepper: { optionalLabel: '可选', completedLabel: '已完成', editableLabel: '可编辑' },
  },
  en_US: {
    openTimepickerLabel: 'Open timepicker options',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      nextPageLabel: 'Next page',
      previousPageLabel: 'Previous page',
      firstPageLabel: 'First page',
      lastPageLabel: 'Last page',
      getRangeLabel: rangeLabel(' of '),
    },
    datepicker: {
      calendarLabel: 'Calendar',
      openCalendarLabel: 'Open calendar',
      closeCalendarLabel: 'Close calendar',
      prevMonthLabel: 'Previous month',
      nextMonthLabel: 'Next month',
      prevYearLabel: 'Previous year',
      nextYearLabel: 'Next year',
      prevMultiYearLabel: 'Previous 24 years',
      nextMultiYearLabel: 'Next 24 years',
      switchToMonthViewLabel: 'Choose date',
      switchToMultiYearViewLabel: 'Choose month and year',
      startDateLabel: 'Start date',
      endDateLabel: 'End date',
      comparisonDateLabel: 'Comparison range',
      formatYearRangeLabel: (start, end) => `${start} to ${end}`,
    },
    stepper: { optionalLabel: 'Optional', completedLabel: 'Completed', editableLabel: 'Editable' },
  },
  es_US: {
    openTimepickerLabel: 'Abrir el selector de hora',
    paginator: {
      itemsPerPageLabel: 'Elementos por página:',
      nextPageLabel: 'Página siguiente',
      previousPageLabel: 'Página anterior',
      firstPageLabel: 'Primera página',
      lastPageLabel: 'Última página',
      getRangeLabel: rangeLabel(' de '),
    },
    datepicker: {
      calendarLabel: 'Calendario',
      openCalendarLabel: 'Abrir calendario',
      closeCalendarLabel: 'Cerrar calendario',
      prevMonthLabel: 'Mes anterior',
      nextMonthLabel: 'Mes siguiente',
      prevYearLabel: 'Año anterior',
      nextYearLabel: 'Año siguiente',
      prevMultiYearLabel: '24 años anteriores',
      nextMultiYearLabel: '24 años siguientes',
      switchToMonthViewLabel: 'Elegir fecha',
      switchToMultiYearViewLabel: 'Elegir mes y año',
      startDateLabel: 'Fecha de inicio',
      endDateLabel: 'Fecha de fin',
      comparisonDateLabel: 'Intervalo de comparación',
      formatYearRangeLabel: (start, end) => `De ${start} a ${end}`,
    },
    stepper: { optionalLabel: 'Opcional', completedLabel: 'Completado', editableLabel: 'Editable' },
  },
  fr_FR: {
    openTimepickerLabel: 'Ouvrir le sélecteur d’heure',
    paginator: {
      itemsPerPageLabel: 'Éléments par page :',
      nextPageLabel: 'Page suivante',
      previousPageLabel: 'Page précédente',
      firstPageLabel: 'Première page',
      lastPageLabel: 'Dernière page',
      getRangeLabel: rangeLabel(' sur '),
    },
    datepicker: {
      calendarLabel: 'Calendrier',
      openCalendarLabel: 'Ouvrir le calendrier',
      closeCalendarLabel: 'Fermer le calendrier',
      prevMonthLabel: 'Mois précédent',
      nextMonthLabel: 'Mois suivant',
      prevYearLabel: 'Année précédente',
      nextYearLabel: 'Année suivante',
      prevMultiYearLabel: '24 années précédentes',
      nextMultiYearLabel: '24 années suivantes',
      switchToMonthViewLabel: 'Choisir une date',
      switchToMultiYearViewLabel: 'Choisir le mois et l’année',
      startDateLabel: 'Date de début',
      endDateLabel: 'Date de fin',
      comparisonDateLabel: 'Période de comparaison',
      formatYearRangeLabel: (start, end) => `De ${start} à ${end}`,
    },
    stepper: { optionalLabel: 'Facultatif', completedLabel: 'Terminé', editableLabel: 'Modifiable' },
  },
  pt_BR: {
    openTimepickerLabel: 'Abrir o seletor de horário',
    paginator: {
      itemsPerPageLabel: 'Itens por página:',
      nextPageLabel: 'Próxima página',
      previousPageLabel: 'Página anterior',
      firstPageLabel: 'Primeira página',
      lastPageLabel: 'Última página',
      getRangeLabel: rangeLabel(' de '),
    },
    datepicker: {
      calendarLabel: 'Calendário',
      openCalendarLabel: 'Abrir calendário',
      closeCalendarLabel: 'Fechar calendário',
      prevMonthLabel: 'Mês anterior',
      nextMonthLabel: 'Próximo mês',
      prevYearLabel: 'Ano anterior',
      nextYearLabel: 'Próximo ano',
      prevMultiYearLabel: '24 anos anteriores',
      nextMultiYearLabel: 'Próximos 24 anos',
      switchToMonthViewLabel: 'Escolher data',
      switchToMultiYearViewLabel: 'Escolher mês e ano',
      startDateLabel: 'Data de início',
      endDateLabel: 'Data de término',
      comparisonDateLabel: 'Intervalo de comparação',
      formatYearRangeLabel: (start, end) => `De ${start} a ${end}`,
    },
    stepper: { optionalLabel: 'Opcional', completedLabel: 'Concluído', editableLabel: 'Editável' },
  },
} satisfies Record<string, MatLocaleLabels>;
