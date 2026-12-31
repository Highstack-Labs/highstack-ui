/*
 * Public API Surface of @highstacklabs2026/ui
 */

export * from './lib/atoms/accordion/accordion.component';
export * from './lib/atoms/alert/alert.component';
export * from './lib/atoms/avatar/avatar.component';
export * from './lib/atoms/badge/badge.component';
export * from './lib/atoms/bar-chart/bar-chart.component';
export * from './lib/atoms/breadcrumb/breadcrumb.component';
export * from './lib/atoms/button/button.component';
export * from './lib/atoms/calendar/calendar.component';
export * from './lib/atoms/card/card.component';
export * from './lib/atoms/checkbox/checkbox.component';
export * from './lib/atoms/combobox/combobox.component';
export * from './lib/atoms/command/command.component';
export * from './lib/atoms/data-list/data-list.component';
export * from './lib/atoms/date-time-picker/date-time-picker.component';
export * from './lib/atoms/date-range-picker/date-range-picker.component';
export * from './lib/atoms/datepicker/datepicker.component';
export * from './lib/atoms/dialog/dialog.types';
export * from './lib/atoms/dialog/dialog.service';
export * from './lib/atoms/dialog/dialog-outlet.component';
export * from './lib/atoms/donut-chart/donut-chart.component';
export * from './lib/atoms/drawer/drawer.component';
export * from './lib/atoms/dropdown/dropdown.component';
export * from './lib/atoms/dropdown/dropdown-choice.component';
export * from './lib/atoms/dropdown/dropdown-sub.component';
export * from './lib/atoms/empty-state/empty-state.component';
export * from './lib/atoms/file-upload/file-upload.component';
export * from './lib/atoms/icon/icon.component';
export * from './lib/atoms/icon/icons';
export * from './lib/atoms/icon/highstack-icons';
export * from './lib/atoms/input/input.component';
export * from './lib/atoms/label/label.component';
export * from './lib/atoms/popover/popover.component';
export * from './lib/atoms/separator/separator.component';
export * from './lib/atoms/line-chart/line-chart.component';
export * from './lib/atoms/loading/loading.component';
export * from './lib/atoms/modal/modal.component';
export * from './lib/atoms/month-picker/month-picker.component';
export * from './lib/atoms/number-input/number-input.component';
export * from './lib/atoms/otp-input/otp-input.component';
export * from './lib/atoms/pagination/pagination.component';
export * from './lib/atoms/phone-input/phone-input.component';
/**
 * Nombrado a propósito, no `export *`: `phone-utils` tiene una docena de
 * helpers internos (parseo, formateo, la tabla de países) y abrirlos todos los
 * volvería API pública para siempre. `checkE164` es lo único que un formulario
 * necesita de ahí: cerrar el botón de envío mientras el número esté incompleto.
 */
export { checkE164 } from './lib/atoms/phone-input/phone-utils';
export * from './lib/atoms/radio/radio.component';
export * from './lib/atoms/segmented/segmented.component';
export * from './lib/atoms/select/select.component';
export * from './lib/atoms/sidebar/sidebar.component';
export * from './lib/atoms/mask-input/mask-input.component';
export * from './lib/atoms/tag-input/tag-input.component';
export * from './lib/atoms/copy-button/copy-button.component';
export * from './lib/atoms/filter-bar/filter-bar.component';
export * from './lib/atoms/selection-bar/selection-bar.component';
export * from './lib/atoms/sortable/sortable.component';
export * from './lib/atoms/navbar/navbar.component';
export * from './lib/atoms/notification-center/notification-center.component';
export * from './lib/atoms/tree/tree.component';
export * from './lib/atoms/rating/rating.component';
export * from './lib/atoms/color-picker/color-picker.component';
export * from './lib/atoms/gallery/gallery.component';
export * from './lib/atoms/scheduler/scheduler.component';
export * from './lib/atoms/kanban/kanban.component';
export * from './lib/atoms/rich-text/rich-text.component';
export * from './lib/atoms/button-group/button-group.component';
export * from './lib/atoms/chat/chat.component';
export * from './lib/atoms/image-cropper/image-cropper.component';
export * from './lib/atoms/signature/signature.component';
export * from './lib/atoms/weekly-hours/weekly-hours.component';
export * from './lib/atoms/slider/slider.component';
export * from './lib/atoms/stat/stat.component';
export * from './lib/atoms/stepper/stepper.component';
export * from './lib/atoms/table/table.types';
export * from './lib/atoms/table/table.component';
export * from './lib/atoms/tabs/tabs.component';
export * from './lib/atoms/textarea/textarea.component';
export * from './lib/atoms/timeline/timeline.component';
export * from './lib/atoms/timepicker/timepicker.component';
export * from './lib/atoms/timezone-select/timezone-select.component';
/**
 * Nombrado a propósito, igual que en `phone-utils`: `cityFromId` es un detalle
 * de cómo se arman las etiquetas y no debería quedar congelado como API
 * pública. Lo de aquí es lo que un formulario sí necesita: preseleccionar la
 * zona del dispositivo y poder pintar un id guardado sin abrir el modal.
 */
export {
  type TimezoneOption,
  type TimezoneGroup,
  getLocalTimezone,
  getTimezoneOffsetMinutes,
  formatOffset,
  toTimezoneOption,
  listTimezones,
  filterTimezones,
  groupByRegion,
} from './lib/atoms/timezone-select/timezone-utils';
export * from './lib/atoms/toast/toast.types';
export * from './lib/atoms/toast/toast.service';
export * from './lib/atoms/tooltip/tooltip.directive';
export * from './lib/atoms/tour/tour.component';
export * from './lib/atoms/switch/switch.component';
export type { ChartSeries } from './lib/shared/chart';
export type { FieldSize, FieldSize as PickerSize } from './lib/shared/field-base';
export type { ErrorPlacement } from './lib/shared/field-error.component';
export * from './lib/providers';

