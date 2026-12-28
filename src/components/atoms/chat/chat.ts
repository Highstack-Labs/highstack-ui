export type ChatStatus = 'sending' | 'sent' | 'read' | 'error';

export interface ChatMessage {
  id: string;
  text: string;
  /** Cuándo se mandó, en ISO. Sin zona es hora local; con `Z` o desfase se pasa a la local. */
  at: string;
  /** La escribió quien usa la app: va a la derecha. */
  mine?: boolean;
  author?: string;
  /** Foto del autor; sin ella se usan sus iniciales. */
  avatar?: string;
  /** Solo se muestra en los mensajes propios. */
  status?: ChatStatus;
}

/** Un mensaje, ya sabiendo qué lugar ocupa en la conversación. */
export interface ChatRow {
  message: ChatMessage;
  /** El día, si es el primer mensaje de ese día. */
  day: string;
  time: string;
  /** Primero y último de una racha seguida del mismo autor. */
  first: boolean;
  last: boolean;
}

/** Pasado este rato, el mismo autor empieza una racha nueva (ms). */
const PAUSE = 5 * 60_000;

/** Agrupa los mensajes por día y por rachas del mismo autor. */
export function chatRows(
  messages: readonly ChatMessage[],
  locale: string,
  now = new Date(),
): ChatRow[] {
  const time = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' });
  const dates = messages.map((m) => new Date(m.at));

  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  /** ¿El mensaje `i` sigue la racha del anterior? */
  const follows = (i: number) => {
    const [a, b] = [messages[i - 1], messages[i]];
    return (
      !!a &&
      !!b &&
      !!a.mine === !!b.mine &&
      (!!a.mine || a.author === b.author) &&
      sameDay(dates[i - 1], dates[i]) &&
      dates[i].getTime() - dates[i - 1].getTime() < PAUSE
    );
  };

  return messages.map((message, i) => ({
    message,
    day: i && sameDay(dates[i - 1], dates[i]) ? '' : dayLabel(dates[i], now, locale),
    time: isNaN(dates[i].getTime()) ? '' : time.format(dates[i]),
    first: !follows(i),
    last: !follows(i + 1),
  }));
}

/** «Hoy», «Ayer» o la fecha, en el idioma del locale. */
function dayLabel(date: Date, now: Date, locale: string): string {
  if (isNaN(date.getTime())) return '';
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = (midnight(date) - midnight(now)) / 86_400_000;
  if (days === 0 || days === -1) {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day');
  }
  return date.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}
