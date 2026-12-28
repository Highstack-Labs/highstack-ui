import { addDays, today, weekday } from '../../../../components/atoms/calendar/date-utils';

export { addDays, today };

/** El lunes de esta semana, para que los ejemplos siempre caigan a la vista. */
export function startOfWeek(): string {
  const now = today();
  return addDays(now, -((weekday(now) + 6) % 7));
}
