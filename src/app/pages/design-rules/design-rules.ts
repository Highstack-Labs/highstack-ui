/**
 * Los valores de la página «Reglas de diseño». Salen de los componentes, y la guía para IA los repite
 * en su sección 3: design-rules.spec.ts comprueba que las dos digan lo mismo.
 */

/** Espacios permitidos, en píxeles. */
export const SPACES: readonly { px: number; use: string }[] = [
  { px: 4, use: 'Un título y su descripción.' },
  { px: 8, use: 'Un icono y su texto; botones vecinos.' },
  { px: 12, use: 'Filas de una lista; controles de una barra de filtros.' },
  { px: 16, use: 'Campos de un formulario; tarjetas vecinas.' },
  { px: 24, use: 'Bloques de la página; el margen de la pantalla.' },
  { px: 48, use: 'Secciones de una página larga de lectura.' },
];

/** Las animaciones que comparte el kit. `name` es la clase, y `--motion-*` sus curvas. */
export const MOTION: readonly { name: string; use: string }[] = [
  { name: 'ui-motion-rise', use: 'Un mensaje, un aviso o el detalle de una fila que aparece.' },
  { name: 'ui-motion-pop', use: 'Algo pequeño que confirma: un contador, una etiqueta, una palomita.' },
  { name: 'ui-motion-error', use: 'El error debajo de un campo.' },
  { name: 'ui-motion-fade', use: 'Contenido que cambia de golpe y no debe moverse.' },
];

/** Escala de texto. `sample` es la clase con la que se muestra. */
export const TYPE: readonly {
  name: string;
  size: number;
  line: number;
  weight: number;
  use: string;
  sample: string;
}[] = [
  {
    name: 'Cifra',
    size: 24,
    line: 32,
    weight: 600,
    use: 'El número de un indicador.',
    sample: 'text-2xl font-semibold tracking-tight tabular-nums',
  },
  {
    name: 'Título de página',
    size: 20,
    line: 28,
    weight: 600,
    use: 'Uno por pantalla.',
    sample: 'text-xl font-semibold tracking-tight',
  },
  {
    name: 'Título de ventana',
    size: 18,
    line: 28,
    weight: 600,
    use: 'Modal y panel lateral.',
    sample: 'text-lg font-semibold tracking-tight',
  },
  {
    name: 'Título de tarjeta',
    size: 16,
    line: 24,
    weight: 600,
    use: 'Encabeza un grupo.',
    sample: 'text-base font-semibold tracking-tight',
  },
  {
    name: 'Texto',
    size: 14,
    line: 20,
    weight: 400,
    use: 'Todo lo demás. Etiquetas y botones, en 500.',
    sample: 'text-sm',
  },
  {
    name: 'Secundario',
    size: 12,
    line: 16,
    weight: 400,
    use: 'Descripciones, fechas y ayudas.',
    sample: 'text-xs text-[var(--color-muted-foreground)]',
  },
];

/** Redondeo por pieza, de menor a mayor. */
export const RADII: readonly { px: number; use: string }[] = [
  { px: 6, use: 'Badge y casilla' },
  { px: 8, use: 'Opción de una lista; control pequeño' },
  { px: 10, use: 'Botón y campo' },
  { px: 12, use: 'Menú, calendario y tabla' },
  { px: 14, use: 'Tarjeta' },
  { px: 18, use: 'Ventana y panel lateral' },
];

/** Alto de los controles según `size`. */
export const HEIGHTS: readonly { size: string; px: number }[] = [
  { size: 'sm', px: 32 },
  { size: 'md', px: 36 },
  { size: 'lg', px: 40 },
];

/** Lo que se repasa antes de dar una pantalla por terminada. */
export const CHECKLIST: readonly string[] = [
  'Hay un solo botón principal a la vista.',
  'Todos los espacios son de la escala, y lo relacionado está más junto que lo que no lo está.',
  'Los bordes izquierdos coinciden: título, tarjetas, tablas y texto.',
  'Los controles de una misma fila tienen el mismo tamaño.',
  'Ninguna tarjeta está dentro de otra.',
  'El color señala un estado o una acción; nunca adorna.',
  'No hay degradados, y solo lo que flota lleva sombra, aparte de la mínima que ya traen los botones.',
  'Se entiende en gris: ningún dato depende solo del color.',
  'Existen el estado vacío, el de carga y el de error.',
  'Se ve bien en claro, en oscuro y a 375 px de ancho.',
];
