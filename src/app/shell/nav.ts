import { IconName } from '../shared/icon/icon.component';

export interface NavItem {
  label: string;
  route: string;
  icon?: IconName;
  /** Muestra la etiqueta «New» en el menú y en el título de su página. */
  isNew?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Componentes recién agregados. Al dejar de ser novedad, basta con quitarlos de aquí. */
const NEW = [
  'Combobox',
  'File Upload',
  'Empty State',
  'Slider',
  'Number Input',
  'Date Range Picker',
  'Command',
  'Stat',
  'Timeline',
  'OTP Input',
  'Bar Chart',
  'Line Chart',
  'Donut Chart',
  'Data List',
  'Month Picker',
  'Date Time Picker',
  'Sidebar',
  'Mask Input',
  'Tag Input',
  'Copy Button',
  'Filter Bar',
  'Navbar',
  'Notification Center',
  'Tree',
  'Rating',
  'Color Picker',
  'Gallery',
  'Scheduler',
  'Kanban',
  'Rich Text',
  'Scroll',
  'Button Group',
  'Chat',
  'Image Cropper',
  'Weekly Hours',
  'Selection Bar',
  'Sortable',
  'Signature',
  'Tour',
];

const atom = (label: string): NavItem => ({
  label,
  route: `/atoms/${label.toLowerCase().replaceAll(' ', '-')}`,
  isNew: NEW.includes(label),
});

/** Menú del showcase. El orden también define los enlaces anterior/siguiente. */
export const NAV: NavGroup[] = [
  {
    label: 'Primeros pasos',
    items: [
      { label: 'Instalación', route: '/installation', icon: 'download' },
      { label: 'Demo', route: '/demo', icon: 'chart' },
      { label: 'Temas', route: '/themes', icon: 'layers' },
      { label: 'Reglas de diseño', route: '/design-rules', icon: 'ruler', isNew: true },
      { label: 'Iconos', route: '/icons', icon: 'grid', isNew: true },
      { label: 'Guía para IA', route: '/ai-guide', icon: 'agent' },
    ],
  },
  {
    label: 'Acciones',
    items: ['Button', 'Button Group', 'Copy Button', 'Dropdown', 'Command', 'Segmented'].map(atom),
  },
  {
    label: 'Formularios',
    items: [
      'Input',
      'Number Input',
      'Mask Input',
      'Textarea',
      'Rich Text',
      'Label',
      'Select',
      'Combobox',
      'Tag Input',
      'Checkbox',
      'Radio',
      'Switch',
      'Slider',
      'Rating',
      'Color Picker',
      'Phone Input',
      'OTP Input',
      'File Upload',
      'Image Cropper',
      'Signature',
      'Calendar',
      'Datepicker',
      'Date Range Picker',
      'Month Picker',
      'Timepicker',
      'Date Time Picker',
      'Timezone Select',
      'Weekly Hours',
    ].map(atom),
  },
  {
    label: 'Superposición',
    items: ['Modal', 'Dialog', 'Drawer', 'Popover', 'Tooltip', 'Tour'].map(atom),
  },
  {
    label: 'Navegación',
    items: ['Navbar', 'Sidebar', 'Tabs', 'Accordion', 'Breadcrumb', 'Pagination', 'Stepper'].map(
      atom,
    ),
  },
  {
    label: 'Datos',
    items: [
      'Card',
      'Stat',
      'Data List',
      'Table',
      'Filter Bar',
      'Selection Bar',
      'Tree',
      'Sortable',
      'Kanban',
      'Scheduler',
      'Chat',
      'Timeline',
      'Gallery',
      'Badge',
      'Avatar',
      'Separator',
      'Scroll',
    ].map(atom),
  },
  { label: 'Gráficas', items: ['Bar Chart', 'Line Chart', 'Donut Chart'].map(atom) },
  {
    label: 'Estado',
    items: ['Alert', 'Toast', 'Notification Center', 'Loading', 'Empty State'].map(atom),
  },
];

/** Minúsculas y sin acentos, para que "guia" encuentre "Guía". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Grupos con las entradas que contienen `query`; los grupos vacíos se omiten. */
export function filterNav(groups: NavGroup[], query: string): NavGroup[] {
  const q = normalize(query);
  if (!q) return groups;
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => normalize(i.label).includes(q)) }))
    .filter((g) => g.items.length);
}
