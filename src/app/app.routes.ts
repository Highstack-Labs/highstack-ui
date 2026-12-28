import { Routes } from '@angular/router';
import { Shell } from './shell/shell';
import { InstallationPage } from './pages/installation/installation.page';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', redirectTo: 'installation', pathMatch: 'full' },
      { path: 'installation', component: InstallationPage },
      // Cada página se carga al visitarla; solo la de inicio va en el bundle inicial.
      {
        path: 'demo',
        loadComponent: () => import('./pages/demo/demo.page').then((m) => m.DemoPage),
      },
      {
        path: 'themes',
        loadComponent: () => import('./pages/themes/themes.page').then((m) => m.ThemesPage),
      },
      {
        path: 'design-rules',
        loadComponent: () =>
          import('./pages/design-rules/design-rules.page').then((m) => m.DesignRulesPage),
      },
      {
        path: 'icons',
        loadComponent: () => import('./pages/icons/icons.page').then((m) => m.IconsPage),
      },
      {
        path: 'ai-guide',
        loadComponent: () => import('./pages/ai-guide/ai-guide.page').then((m) => m.AiGuidePage),
      },
      {
        path: 'atoms/button',
        loadComponent: () => import('./pages/atoms/button/button.page').then((m) => m.ButtonPage),
      },
      {
        path: 'atoms/input',
        loadComponent: () => import('./pages/atoms/input/input.page').then((m) => m.InputPage),
      },
      {
        path: 'atoms/number-input',
        loadComponent: () =>
          import('./pages/atoms/number-input/number-input.page').then((m) => m.NumberInputPage),
      },
      {
        path: 'atoms/label',
        loadComponent: () => import('./pages/atoms/label/label.page').then((m) => m.LabelPage),
      },
      {
        path: 'atoms/badge',
        loadComponent: () => import('./pages/atoms/badge/badge.page').then((m) => m.BadgePage),
      },
      {
        path: 'atoms/card',
        loadComponent: () => import('./pages/atoms/card/card.page').then((m) => m.CardPage),
      },
      {
        path: 'atoms/modal',
        loadComponent: () => import('./pages/atoms/modal/modal.page').then((m) => m.ModalPage),
      },
      {
        path: 'atoms/drawer',
        loadComponent: () => import('./pages/atoms/drawer/drawer.page').then((m) => m.DrawerPage),
      },
      {
        path: 'atoms/popover',
        loadComponent: () =>
          import('./pages/atoms/popover/popover.page').then((m) => m.PopoverPage),
      },
      {
        path: 'atoms/separator',
        loadComponent: () =>
          import('./pages/atoms/separator/separator.page').then((m) => m.SeparatorPage),
      },
      {
        path: 'atoms/checkbox',
        loadComponent: () =>
          import('./pages/atoms/checkbox/checkbox.page').then((m) => m.CheckboxPage),
      },
      {
        path: 'atoms/switch',
        loadComponent: () => import('./pages/atoms/switch/switch.page').then((m) => m.SwitchPage),
      },
      {
        path: 'atoms/slider',
        loadComponent: () => import('./pages/atoms/slider/slider.page').then((m) => m.SliderPage),
      },
      {
        path: 'atoms/radio',
        loadComponent: () => import('./pages/atoms/radio/radio.page').then((m) => m.RadioPage),
      },
      {
        path: 'atoms/segmented',
        loadComponent: () =>
          import('./pages/atoms/segmented/segmented.page').then((m) => m.SegmentedPage),
      },
      {
        path: 'atoms/calendar',
        loadComponent: () =>
          import('./pages/atoms/calendar/calendar.page').then((m) => m.CalendarPage),
      },
      {
        path: 'atoms/datepicker',
        loadComponent: () =>
          import('./pages/atoms/datepicker/datepicker.page').then((m) => m.DatepickerPage),
      },
      {
        path: 'atoms/timepicker',
        loadComponent: () =>
          import('./pages/atoms/timepicker/timepicker.page').then((m) => m.TimepickerPage),
      },
      {
        path: 'atoms/timezone-select',
        loadComponent: () =>
          import('./pages/atoms/timezone-select/timezone-select.page').then(
            (m) => m.TimezoneSelectPage,
          ),
      },
      {
        path: 'atoms/avatar',
        loadComponent: () => import('./pages/atoms/avatar/avatar.page').then((m) => m.AvatarPage),
      },
      {
        path: 'atoms/tour',
        loadComponent: () => import('./pages/atoms/tour/tour.page').then((m) => m.TourPage),
      },
      {
        path: 'atoms/tooltip',
        loadComponent: () =>
          import('./pages/atoms/tooltip/tooltip.page').then((m) => m.TooltipPage),
      },
      {
        path: 'atoms/dropdown',
        loadComponent: () =>
          import('./pages/atoms/dropdown/dropdown.page').then((m) => m.DropdownPage),
      },
      {
        path: 'atoms/select',
        loadComponent: () => import('./pages/atoms/select/select.page').then((m) => m.SelectPage),
      },
      {
        path: 'atoms/combobox',
        loadComponent: () =>
          import('./pages/atoms/combobox/combobox.page').then((m) => m.ComboboxPage),
      },
      {
        path: 'atoms/tabs',
        loadComponent: () => import('./pages/atoms/tabs/tabs.page').then((m) => m.TabsPage),
      },
      {
        path: 'atoms/alert',
        loadComponent: () => import('./pages/atoms/alert/alert.page').then((m) => m.AlertPage),
      },
      {
        path: 'atoms/toast',
        loadComponent: () => import('./pages/atoms/toast/toast.page').then((m) => m.ToastPage),
      },
      {
        path: 'atoms/loading',
        loadComponent: () =>
          import('./pages/atoms/loading/loading.page').then((m) => m.LoadingPage),
      },
      {
        path: 'atoms/empty-state',
        loadComponent: () =>
          import('./pages/atoms/empty-state/empty-state.page').then((m) => m.EmptyStatePage),
      },
      {
        path: 'atoms/textarea',
        loadComponent: () =>
          import('./pages/atoms/textarea/textarea.page').then((m) => m.TextareaPage),
      },
      {
        path: 'atoms/phone-input',
        loadComponent: () =>
          import('./pages/atoms/phone-input/phone-input.page').then((m) => m.PhoneInputPage),
      },
      {
        path: 'atoms/file-upload',
        loadComponent: () =>
          import('./pages/atoms/file-upload/file-upload.page').then((m) => m.FileUploadPage),
      },
      {
        path: 'atoms/accordion',
        loadComponent: () =>
          import('./pages/atoms/accordion/accordion.page').then((m) => m.AccordionPage),
      },
      {
        path: 'atoms/breadcrumb',
        loadComponent: () =>
          import('./pages/atoms/breadcrumb/breadcrumb.page').then((m) => m.BreadcrumbPage),
      },
      {
        path: 'atoms/table',
        loadComponent: () => import('./pages/atoms/table/table.page').then((m) => m.TablePage),
      },
      {
        path: 'atoms/pagination',
        loadComponent: () =>
          import('./pages/atoms/pagination/pagination.page').then((m) => m.PaginationPage),
      },
      {
        path: 'atoms/dialog',
        loadComponent: () => import('./pages/atoms/dialog/dialog.page').then((m) => m.DialogPage),
      },
      {
        path: 'atoms/stepper',
        loadComponent: () =>
          import('./pages/atoms/stepper/stepper.page').then((m) => m.StepperPage),
      },
      {
        path: 'atoms/date-range-picker',
        loadComponent: () =>
          import('./pages/atoms/date-range-picker/date-range-picker.page').then(
            (m) => m.DateRangePickerPage,
          ),
      },
      {
        path: 'atoms/command',
        loadComponent: () =>
          import('./pages/atoms/command/command.page').then((m) => m.CommandPage),
      },
      {
        path: 'atoms/stat',
        loadComponent: () => import('./pages/atoms/stat/stat.page').then((m) => m.StatPage),
      },
      {
        path: 'atoms/timeline',
        loadComponent: () =>
          import('./pages/atoms/timeline/timeline.page').then((m) => m.TimelinePage),
      },
      {
        path: 'atoms/otp-input',
        loadComponent: () =>
          import('./pages/atoms/otp-input/otp-input.page').then((m) => m.OtpInputPage),
      },
      {
        path: 'atoms/bar-chart',
        loadComponent: () =>
          import('./pages/atoms/bar-chart/bar-chart.page').then((m) => m.BarChartPage),
      },
      {
        path: 'atoms/line-chart',
        loadComponent: () =>
          import('./pages/atoms/line-chart/line-chart.page').then((m) => m.LineChartPage),
      },
      {
        path: 'atoms/donut-chart',
        loadComponent: () =>
          import('./pages/atoms/donut-chart/donut-chart.page').then((m) => m.DonutChartPage),
      },
      {
        path: 'atoms/data-list',
        loadComponent: () =>
          import('./pages/atoms/data-list/data-list.page').then((m) => m.DataListPage),
      },
      {
        path: 'atoms/month-picker',
        loadComponent: () =>
          import('./pages/atoms/month-picker/month-picker.page').then((m) => m.MonthPickerPage),
      },
      {
        path: 'atoms/date-time-picker',
        loadComponent: () =>
          import('./pages/atoms/date-time-picker/date-time-picker.page').then(
            (m) => m.DateTimePickerPage,
          ),
      },
      {
        path: 'atoms/sidebar',
        loadComponent: () =>
          import('./pages/atoms/sidebar/sidebar.page').then((m) => m.SidebarPage),
      },
      {
        path: 'atoms/mask-input',
        loadComponent: () =>
          import('./pages/atoms/mask-input/mask-input.page').then((m) => m.MaskInputPage),
      },
      {
        path: 'atoms/tag-input',
        loadComponent: () =>
          import('./pages/atoms/tag-input/tag-input.page').then((m) => m.TagInputPage),
      },
      {
        path: 'atoms/copy-button',
        loadComponent: () =>
          import('./pages/atoms/copy-button/copy-button.page').then((m) => m.CopyButtonPage),
      },
      {
        path: 'atoms/filter-bar',
        loadComponent: () =>
          import('./pages/atoms/filter-bar/filter-bar.page').then((m) => m.FilterBarPage),
      },
      {
        path: 'atoms/selection-bar',
        loadComponent: () =>
          import('./pages/atoms/selection-bar/selection-bar.page').then((m) => m.SelectionBarPage),
      },
      {
        path: 'atoms/sortable',
        loadComponent: () =>
          import('./pages/atoms/sortable/sortable.page').then((m) => m.SortablePage),
      },
      {
        path: 'atoms/navbar',
        loadComponent: () => import('./pages/atoms/navbar/navbar.page').then((m) => m.NavbarPage),
      },
      {
        path: 'atoms/notification-center',
        loadComponent: () =>
          import('./pages/atoms/notification-center/notification-center.page').then(
            (m) => m.NotificationCenterPage,
          ),
      },
      {
        path: 'atoms/tree',
        loadComponent: () => import('./pages/atoms/tree/tree.page').then((m) => m.TreePage),
      },
      {
        path: 'atoms/rating',
        loadComponent: () => import('./pages/atoms/rating/rating.page').then((m) => m.RatingPage),
      },
      {
        path: 'atoms/color-picker',
        loadComponent: () =>
          import('./pages/atoms/color-picker/color-picker.page').then((m) => m.ColorPickerPage),
      },
      {
        path: 'atoms/gallery',
        loadComponent: () =>
          import('./pages/atoms/gallery/gallery.page').then((m) => m.GalleryPage),
      },
      {
        path: 'atoms/scheduler',
        loadComponent: () =>
          import('./pages/atoms/scheduler/scheduler.page').then((m) => m.SchedulerPage),
      },
      {
        path: 'atoms/kanban',
        loadComponent: () => import('./pages/atoms/kanban/kanban.page').then((m) => m.KanbanPage),
      },
      {
        path: 'atoms/button-group',
        loadComponent: () =>
          import('./pages/atoms/button-group/button-group.page').then((m) => m.ButtonGroupPage),
      },
      {
        path: 'atoms/chat',
        loadComponent: () => import('./pages/atoms/chat/chat.page').then((m) => m.ChatPage),
      },
      {
        path: 'atoms/image-cropper',
        loadComponent: () =>
          import('./pages/atoms/image-cropper/image-cropper.page').then((m) => m.ImageCropperPage),
      },
      {
        path: 'atoms/signature',
        loadComponent: () =>
          import('./pages/atoms/signature/signature.page').then((m) => m.SignaturePage),
      },
      {
        path: 'atoms/weekly-hours',
        loadComponent: () =>
          import('./pages/atoms/weekly-hours/weekly-hours.page').then((m) => m.WeeklyHoursPage),
      },
      {
        path: 'atoms/scroll',
        loadComponent: () => import('./pages/atoms/scroll/scroll.page').then((m) => m.ScrollPage),
      },
      {
        path: 'atoms/rich-text',
        loadComponent: () =>
          import('./pages/atoms/rich-text/rich-text.page').then((m) => m.RichTextPage),
      },
    ],
  },
];
