import { Product } from '../../shared/brand/product-mark.component';

export type Status = 'activo' | 'prueba' | 'pausado';

export interface Customer {
  id: number;
  name: string;
  company: string;
  product: Product;
  status: Status;
  amount: number;
}

/** Clientes inventados para la demo. */
export const CUSTOMERS: readonly Customer[] = [
  { id: 1, name: 'Ana Ruiz', company: 'Café Nube', product: 'CRM', status: 'activo', amount: 240 },
  {
    id: 2,
    name: 'Luis Mora',
    company: 'Taller Sur',
    product: 'Cloud',
    status: 'prueba',
    amount: 0,
  },
  {
    id: 3,
    name: 'Sara Gil',
    company: 'Estudio Prisma',
    product: 'Studio',
    status: 'activo',
    amount: 180,
  },
  {
    id: 4,
    name: 'Iván Peña',
    company: 'Logística Andes',
    product: 'AI',
    status: 'activo',
    amount: 420,
  },
  {
    id: 5,
    name: 'Marta León',
    company: 'Clínica Alba',
    product: 'CRM',
    status: 'pausado',
    amount: 90,
  },
  {
    id: 6,
    name: 'Pablo Ríos',
    company: 'Verde Mercado',
    product: 'Cloud',
    status: 'activo',
    amount: 310,
  },
  { id: 7, name: 'Elena Cruz', company: 'Faro Legal', product: 'AI', status: 'prueba', amount: 0 },
  {
    id: 8,
    name: 'Tomás Vega',
    company: 'Rueda Libre',
    product: 'CRM',
    status: 'activo',
    amount: 150,
  },
  {
    id: 9,
    name: 'Nora Soto',
    company: 'Casa Lino',
    product: 'Studio',
    status: 'activo',
    amount: 205,
  },
  {
    id: 10,
    name: 'Hugo Díaz',
    company: 'Puerto Digital',
    product: 'Cloud',
    status: 'pausado',
    amount: 60,
  },
  {
    id: 11,
    name: 'Clara Paz',
    company: 'Mundo Papel',
    product: 'CRM',
    status: 'activo',
    amount: 275,
  },
];

/** Correo inventado a partir del nombre: `ana.ruiz@example.com`. */
export const emailOf = ({ name }: Pick<Customer, 'name'>): string =>
  `${name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '.')}@example.com`;

/** Tamaño de los componentes del demo; se elige arriba de la app. */
export type DemoSize = 'sm' | 'md';

export const PRODUCTS: readonly { name: Product; description: string }[] = [
  { name: 'CRM', description: 'Seguimiento comercial' },
  { name: 'AI', description: 'Asistentes de IA' },
  { name: 'Cloud', description: 'Infraestructura' },
  { name: 'Studio', description: 'Desarrollo' },
  { name: 'UI Kit', description: 'Componentes para Angular' },
];

/** Fecha local en ISO (YYYY-MM-DD), a `days` días de hoy. */
export function isoDay(days = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
