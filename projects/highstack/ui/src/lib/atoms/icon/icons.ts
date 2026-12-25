/**
 * Dibujo de un icono, en una cuadrícula de 24 con el trazo entre 3 y 21, puntas y esquinas redondas.
 *
 * `body` es la forma cerrada, que el estilo suave rellena; `detail` va solo en trazo. Los de puro
 * trazo (flechas, visto, cerrar) no tienen `body`: en suave solo toman el color del tema.
 */
export interface IconData {
  readonly body?: string;
  readonly detail?: string;
}

/*
 * Una constante por icono, y no un mapa con nombres: así cada app carga solo los que importa.
 * Donde cabe, el detalle es una barrita corta, como las del símbolo de la marca.
 */

// --- Navegación ---

export const iconHome: IconData = {
  body: 'M4 11.2c0-1.1.5-2.1 1.3-2.8l4.4-3.9a3.5 3.5 0 0 1 4.6 0l4.4 3.9c.8.7 1.3 1.7 1.3 2.8V16a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16Z',
  detail: 'M9.75 16h4.5',
};
export const iconSearch: IconData = {
  body: 'M17.5 10.75a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 0 1 13.5 0Z',
  detail: 'M15.75 15.75 20 20',
};
export const iconMenu: IconData = { detail: 'M4 6.5h16M4 12h16M4 17.5h9' };
export const iconMore: IconData = {
  detail:
    'M6.25 12a0.75 0.75 0 1 1-1.5 0 0.75 0.75 0 0 1 1.5 0ZM12.75 12a0.75 0.75 0 1 1-1.5 0 0.75 0.75 0 0 1 1.5 0ZM19.25 12a0.75 0.75 0 1 1-1.5 0 0.75 0.75 0 0 1 1.5 0Z',
};
export const iconChevronDown: IconData = { detail: 'm6 9 6 6 6-6' };
export const iconChevronUp: IconData = { detail: 'm18 15-6-6-6 6' };
export const iconChevronLeft: IconData = { detail: 'm15 18-6-6 6-6' };
export const iconChevronRight: IconData = { detail: 'm9 18 6-6-6-6' };
export const iconArrowLeft: IconData = { detail: 'M19.5 12h-15M10.5 6l-6 6 6 6' };
export const iconArrowRight: IconData = { detail: 'M4.5 12h15M13.5 6l6 6-6 6' };
export const iconArrowUpRight: IconData = { detail: 'M7 17 17 7M8.5 7H17v8.5' };
export const iconArrowDownRight: IconData = { detail: 'm7 7 10 10M17 8.5V17H8.5' };
export const iconExternal: IconData = {
  detail: 'M14 4h6v6M20 4l-8.5 8.5M10 5H8a4 4 0 0 0-4 4v7a4 4 0 0 0 4 4h7a4 4 0 0 0 4-4v-2',
};
export const iconSidebar: IconData = {
  body: 'M8 3.5h8A4.5 4.5 0 0 1 20.5 8v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5Z',
  detail: 'M9.25 3.5v17',
};
export const iconList: IconData = {
  detail:
    'M9 6.5h11.5M9 12h11.5M9 17.5h11.5M4.75 6.5a0.5 0.5 0 1 1-1 0 0.5 0.5 0 0 1 1 0ZM4.75 12a0.5 0.5 0 1 1-1 0 0.5 0.5 0 0 1 1 0ZM4.75 17.5a0.5 0.5 0 1 1-1 0 0.5 0.5 0 0 1 1 0Z',
};
export const iconGrid: IconData = {
  body: 'M5.75 3.5h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25a2.25 2.25 0 0 1-2.25 2.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25a2.25 2.25 0 0 1 2.25-2.25ZM16 3.5h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25a2.25 2.25 0 0 1-2.25 2.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25a2.25 2.25 0 0 1 2.25-2.25ZM5.75 13.75h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25a2.25 2.25 0 0 1-2.25 2.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25a2.25 2.25 0 0 1 2.25-2.25ZM16 13.75h2.25a2.25 2.25 0 0 1 2.25 2.25v2.25a2.25 2.25 0 0 1-2.25 2.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25a2.25 2.25 0 0 1 2.25-2.25Z',
};

// --- Acciones ---

export const iconPlus: IconData = { detail: 'M12 5v14M5 12h14' };
export const iconMinus: IconData = { detail: 'M5 12h14' };
export const iconCheck: IconData = { detail: 'm4.5 12.5 4.75 4.75L19.5 7' };
export const iconClose: IconData = { detail: 'm6 6 12 12M18 6 6 18' };
export const iconCopy: IconData = {
  body: 'M12 8.5h5a3.5 3.5 0 0 1 3.5 3.5v5a3.5 3.5 0 0 1-3.5 3.5h-5a3.5 3.5 0 0 1-3.5-3.5v-5a3.5 3.5 0 0 1 3.5-3.5Z',
  detail: 'M15.28 5.25a3.5 3.5 0 0 0-3.03-1.75H7A3.5 3.5 0 0 0 3.5 7v5.25a3.5 3.5 0 0 0 1.75 3.03',
};
export const iconEdit: IconData = {
  body: 'M14.6 5.4a2.83 2.83 0 0 1 4 4L9.4 18.6a3 3 0 0 1-1.4.8l-2.9.7a1 1 0 0 1-1.2-1.2l.7-2.9a3 3 0 0 1 .8-1.4Z',
  detail: 'm12.75 7.25 4 4',
};
export const iconTrash: IconData = {
  body: 'M6 7h12l-.7 10.2a3.5 3.5 0 0 1-3.5 3.3h-3.6a3.5 3.5 0 0 1-3.5-3.3Z',
  detail:
    'M4 7h16M9 7l.5-1.8a2.3 2.3 0 0 1 2.2-1.7h.6a2.3 2.3 0 0 1 2.2 1.7L15 7M10.25 11.5V16M13.75 11.5V16',
};
export const iconDownload: IconData = {
  detail: 'M12 3.5v11.25M7.75 10.5 12 14.75l4.25-4.25M4 15.5v1a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-1',
};
export const iconUpload: IconData = {
  detail: 'M12 15V3.75M7.75 8 12 3.75 16.25 8M4 15.5v1a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-1',
};
export const iconSave: IconData = {
  body: 'M7.5 3.5h7.1a3 3 0 0 1 2.1.9l2.9 2.9a3 3 0 0 1 .9 2.1v7.1a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z',
  detail:
    'M8 3.5v2.75a1.5 1.5 0 0 0 1.5 1.5h4M8 20.5v-4a1.75 1.75 0 0 1 1.75-1.75h4.5A1.75 1.75 0 0 1 16 16.5v4',
};
export const iconShare: IconData = {
  body: 'M20.75 5.75a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0ZM8.75 12a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0ZM20.75 18.25a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z',
  detail: 'm8.5 10.7 7-3.65M8.5 13.3l7 3.65',
};
export const iconSend: IconData = {
  body: 'M18.9 3.7 4.7 8.4c-1.2.4-1.3 2-.2 2.6l5.3 2.6a1.5 1.5 0 0 1 .7.7l2.6 5.3c.6 1.1 2.2 1 2.6-.2l4.6-14.3a1.1 1.1 0 0 0-1.4-1.4Z',
  detail: 'M10.3 13.7 14 10',
};
export const iconRefresh: IconData = {
  detail: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3l2.2 2.2M19.5 4.5v4.4h-4.4',
};
export const iconFilter: IconData = {
  body: 'M5.6 4.5h12.8c1.4 0 2.1 1.6 1.2 2.6l-4.5 5.2a2.5 2.5 0 0 0-.6 1.6v3.6a1.6 1.6 0 0 1-.9 1.4l-2 1a1.4 1.4 0 0 1-2.1-1.3v-4.7a2.5 2.5 0 0 0-.6-1.6L4.4 7.1c-.9-1-.2-2.6 1.2-2.6Z',
};
export const iconLink: IconData = {
  detail:
    'M10 14a4 4 0 0 0 5.66 0l3-3A4 4 0 0 0 13 5.34l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3A4 4 0 0 0 11 18.66l1-1',
};
export const iconLogOut: IconData = {
  detail: 'M13.5 4.5h-5a4 4 0 0 0-4 4v7a4 4 0 0 0 4 4h5M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5',
};
export const iconEye: IconData = {
  body: 'M3.4 13.1a2.2 2.2 0 0 1 0-2.2C5.2 7.9 8.3 5.75 12 5.75s6.8 2.15 8.6 5.15a2.2 2.2 0 0 1 0 2.2c-1.8 3-4.9 5.15-8.6 5.15s-6.8-2.15-8.6-5.15Z',
  detail: 'M14.75 12a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z',
};
export const iconEyeOff: IconData = {
  detail:
    'M9.9 5.95a9 9 0 0 1 2.1-.2c3.7 0 6.8 2.15 8.6 5.15a2.2 2.2 0 0 1 0 2.2 11 11 0 0 1-1.9 2.35M16 17.25a9 9 0 0 1-4 1c-3.7 0-6.8-2.15-8.6-5.15a2.2 2.2 0 0 1 0-2.2A11 11 0 0 1 7.5 7M4 4l16 16',
};

// --- Personas y comunicación ---

export const iconUser: IconData = {
  body: 'M16 7.75a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.75 19c0-3 3.2-4.75 7.25-4.75S19.25 16 19.25 19c0 .9-.7 1.5-1.6 1.5H6.35c-.9 0-1.6-.6-1.6-1.5Z',
};
export const iconTeam: IconData = {
  body: 'M12.75 8A3.75 3.75 0 1 1 5.25 8a3.75 3.75 0 0 1 7.5 0ZM2.75 19.1c0-2.9 2.8-4.85 6.25-4.85s6.25 1.95 6.25 4.85c0 .8-.6 1.4-1.4 1.4h-9.7c-.8 0-1.4-.6-1.4-1.4Z',
  detail:
    'M15.75 4.5a3.75 3.75 0 0 1 0 7M18.25 14.75c1.85.75 3 2.3 3 4.35 0 .8-.6 1.4-1.4 1.4h-1.1',
};
export const iconMessage: IconData = {
  body: 'M8 4h8a4.5 4.5 0 0 1 4.5 4.5v4A4.5 4.5 0 0 1 16 17h-3.6l-3.7 3.1a1.05 1.05 0 0 1-1.7-.8v-2.4a4.5 4.5 0 0 1-3.5-4.4v-4A4.5 4.5 0 0 1 8 4Z',
  detail: 'M8.5 8.75h7M8.5 12.25h3.5',
};
export const iconMail: IconData = {
  body: 'M8 4.5h8a4.5 4.5 0 0 1 4.5 4.5v6a4.5 4.5 0 0 1-4.5 4.5h-8a4.5 4.5 0 0 1-4.5-4.5v-6a4.5 4.5 0 0 1 4.5-4.5Z',
  detail: 'm6.75 9 3.6 2.8a2.7 2.7 0 0 0 3.3 0L17.25 9',
};
export const iconPhone: IconData = {
  body: 'M5.5 4h2.2a1.8 1.8 0 0 1 1.7 1.2l.9 2.5a1.8 1.8 0 0 1-.5 1.95l-1 .9a12 12 0 0 0 4.7 4.7l.9-1a1.8 1.8 0 0 1 1.95-.5l2.5.9a1.8 1.8 0 0 1 1.2 1.7v2.15a2 2 0 0 1-2 2C10.1 20.5 3.5 13.9 3.5 6a2 2 0 0 1 2-2Z',
};
export const iconBell: IconData = {
  body: 'M12 3a6 6 0 0 0-6 6v2.6c0 .9-.3 1.7-.8 2.4l-.9 1.3A1.7 1.7 0 0 0 5.7 18h12.6a1.7 1.7 0 0 0 1.4-2.7l-.9-1.3c-.5-.7-.8-1.5-.8-2.4V9a6 6 0 0 0-6-6Z',
  detail: 'M10 21h4',
};
export const iconAgent: IconData = {
  body: 'M8.5 7.5h7A4.5 4.5 0 0 1 20 12v4a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16v-4a4.5 4.5 0 0 1 4.5-4.5Z',
  detail: 'M12 3.5v4M9.25 12.75v2.5M14.75 12.75v2.5',
};

// --- Contenido ---

export const iconCalendar: IconData = {
  body: 'M8 5h8a4.5 4.5 0 0 1 4.5 4.5V16a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V9.5A4.5 4.5 0 0 1 8 5Z',
  detail: 'M8.25 3v3.75M15.75 3v3.75M3.5 11h17M8.25 15.5h3.5',
};
export const iconCalendarClock: IconData = {
  body: 'M21 16.25a4.75 4.75 0 1 1-9.5 0 4.75 4.75 0 0 1 9.5 0Z',
  detail:
    'M9.25 20.5H8A4.5 4.5 0 0 1 3.5 16V9.5A4.5 4.5 0 0 1 8 5h8a4.5 4.5 0 0 1 4.4 3.5M8.25 3v3.75M15.75 3v3.75M3.5 11H9M16.25 14v2.25l1.5 1',
};
export const iconClock: IconData = {
  body: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  detail: 'M12 7.5V12l2.75 2',
};
export const iconDocument: IconData = {
  body: 'M8.5 3h4.7a3 3 0 0 1 2.1.9l3.3 3.3a3 3 0 0 1 .9 2.1V17a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z',
  detail: 'M13.5 3.25V7a2 2 0 0 0 2 2h3.75M8.5 13h7M8.5 16.75h3.5',
};
export const iconFolder: IconData = {
  body: 'M3.5 8A3.5 3.5 0 0 1 7 4.5h1.9a3 3 0 0 1 2.2 1l.9 1a3 3 0 0 0 2.2 1h2.3a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4Z',
  detail: 'M8 15.5h4',
};
export const iconImage: IconData = {
  body: 'M8 3.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5h-8a4.5 4.5 0 0 1-4.5-4.5v-8a4.5 4.5 0 0 1 4.5-4.5Z',
  detail:
    'm4.25 17.5 3.6-3.6a2.25 2.25 0 0 1 3.2 0l6.2 6.2M14 15.5l.9-.9a2.25 2.25 0 0 1 3.2 0l2.2 2.2M16.1 8.75a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0Z',
};
export const iconInbox: IconData = {
  body: 'M7.9 4.5h8.2a3 3 0 0 1 2.8 1.95l1.9 6.15a3 3 0 0 1 .2 1v1.9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-1.9a3 3 0 0 1 .2-1l1.9-6.15A3 3 0 0 1 7.9 4.5Z',
  detail:
    'M3.25 13h4.1a1.5 1.5 0 0 1 1.3.75l.5.9a1.5 1.5 0 0 0 1.3.75h3.1a1.5 1.5 0 0 0 1.3-.75l.5-.9a1.5 1.5 0 0 1 1.3-.75h4.1',
};
export const iconTag: IconData = {
  body: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h4.85a3 3 0 0 1 2.1.9l6.1 6.1a3 3 0 0 1 0 4.25l-4.3 4.3a3 3 0 0 1-4.25 0l-6.1-6.1a3 3 0 0 1-.9-2.1Z',
  detail: 'M9.1 8.5a0.6 0.6 0 1 1-1.2 0 0.6 0.6 0 0 1 1.2 0Z',
};
export const iconStar: IconData = {
  body: 'M11 5.06Q12 3.1 13 5.06L14.33 7.67Q14.88 8.74 16.07 8.92L18.96 9.39Q21.13 9.73 19.58 11.29L17.51 13.36Q16.66 14.21 16.85 15.4L17.3 18.29Q17.64 20.47 15.68 19.47L13.07 18.14Q12 17.6 10.93 18.14L8.32 19.47Q6.36 20.47 6.7 18.29L7.15 15.4Q7.34 14.21 6.49 13.36L4.42 11.29Q2.87 9.73 5.04 9.39L7.93 8.92Q9.12 8.74 9.67 7.67Z',
};
export const iconChart: IconData = {
  body: 'M5 12a1.9 1.9 0 0 1 1.9 1.9v4.7a1.9 1.9 0 0 1-3.8 0v-4.7A1.9 1.9 0 0 1 5 12ZM12 3.5a1.9 1.9 0 0 1 1.9 1.9v13.2a1.9 1.9 0 0 1-3.8 0v-13.2A1.9 1.9 0 0 1 12 3.5ZM19 8a1.9 1.9 0 0 1 1.9 1.9v8.7a1.9 1.9 0 0 1-3.8 0v-8.7A1.9 1.9 0 0 1 19 8Z',
};
export const iconCreditCard: IconData = {
  body: 'M7 5h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4Z',
  detail: 'M3 10h18M7 15h3.5',
};
export const iconMapPin: IconData = {
  body: 'M12 3a7 7 0 0 0-7 7c0 4.1 3.1 7.9 5.5 10.2a2.15 2.15 0 0 0 3 0C15.9 17.9 19 14.1 19 10a7 7 0 0 0-7-7Z',
  detail: 'M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
};

// --- Sistema ---

export const iconSettings: IconData = {
  body: 'M12 3C13.35 3 13.75 5.04 14.72 5.44C15.69 5.84 17.41 4.68 18.36 5.64C19.32 6.59 18.16 8.31 18.56 9.28C18.96 10.25 21 10.65 21 12C21 13.35 18.96 13.75 18.56 14.72C18.16 15.69 19.32 17.41 18.36 18.36C17.41 19.32 15.69 18.16 14.72 18.56C13.75 18.96 13.35 21 12 21C10.65 21 10.25 18.96 9.28 18.56C8.31 18.16 6.59 19.32 5.64 18.36C4.68 17.41 5.84 15.69 5.44 14.72C5.04 13.75 3 13.35 3 12C3 10.65 5.04 10.25 5.44 9.28C5.84 8.31 4.68 6.59 5.64 5.64C6.59 4.68 8.31 5.84 9.28 5.44C10.25 5.04 10.65 3 12 3Z',
  detail: 'M14.75 12a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z',
};
export const iconShield: IconData = {
  body: 'M10.7 3.3a3.4 3.4 0 0 1 2.6 0l4.6 1.9A3.4 3.4 0 0 1 20 8.3v3.2c0 4.3-2.7 7.5-6.5 9.1a3.9 3.9 0 0 1-3 0C6.7 19 4 15.8 4 11.5V8.3a3.4 3.4 0 0 1 2.1-3.1Z',
  detail: 'm8.9 12 2.2 2.2 4-4.2',
};
export const iconLock: IconData = {
  body: 'M8.5 10.5h7a3.5 3.5 0 0 1 3.5 3.5v3a3.5 3.5 0 0 1-3.5 3.5h-7a3.5 3.5 0 0 1-3.5-3.5v-3a3.5 3.5 0 0 1 3.5-3.5Z',
  detail: 'M8 10.5V7.25a4 4 0 0 1 8 0v3.25M12 14.5v2',
};
export const iconCloud: IconData = {
  body: 'M7.3 19.25a4.6 4.6 0 0 1-.8-9.15 5.9 5.9 0 0 1 11.3.9 4.2 4.2 0 0 1-.4 8.25Z',
};
export const iconGlobe: IconData = {
  body: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  detail:
    'M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.3-3.4-8.5s1.2-6.2 3.4-8.5Z',
};
export const iconLayers: IconData = {
  body: 'M10.04 3.81Q12 2.8 13.96 3.81L20.18 7.02Q21.6 7.75 20.18 8.48L13.96 11.69Q12 12.7 10.04 11.69L3.82 8.48Q2.4 7.75 3.82 7.02Z',
  detail: 'm3.5 12 7.1 3.65a3 3 0 0 0 2.8 0L20.5 12M3.5 16.25l7.1 3.65a3 3 0 0 0 2.8 0l7.1-3.65',
};
export const iconCode: IconData = {
  detail: 'M8 7.5 3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5M13.5 5l-3 14',
};
export const iconFlow: IconData = {
  body: 'M5.75 3.5h3a2.25 2.25 0 0 1 2.25 2.25v2a2.25 2.25 0 0 1-2.25 2.25h-3a2.25 2.25 0 0 1-2.25-2.25v-2a2.25 2.25 0 0 1 2.25-2.25ZM15.25 14h3a2.25 2.25 0 0 1 2.25 2.25v2a2.25 2.25 0 0 1-2.25 2.25h-3a2.25 2.25 0 0 1-2.25-2.25v-2a2.25 2.25 0 0 1 2.25-2.25Z',
  detail: 'M7.25 10v3.25a4 4 0 0 0 4 4H13',
};
export const iconDesktop: IconData = {
  body: 'M7 4h10a4 4 0 0 1 4 4v4.5a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4v-4.5a4 4 0 0 1 4-4Z',
  detail: 'M12 16.5v4M8.5 20.5h7',
};
export const iconMobile: IconData = {
  body: 'M10 3h4a3.5 3.5 0 0 1 3.5 3.5v11a3.5 3.5 0 0 1-3.5 3.5h-4a3.5 3.5 0 0 1-3.5-3.5v-11a3.5 3.5 0 0 1 3.5-3.5Z',
  detail: 'M10.75 17.5h2.5',
};
export const iconBolt: IconData = {
  body: 'M13.28 3.9Q13.4 2.4 12.47 3.58L5.52 12.39Q4.4 13.8 6.2 13.8L10.4 13.8Q11.2 13.8 11.14 14.6L10.72 20.1Q10.6 21.6 11.53 20.42L18.48 11.61Q19.6 10.2 17.8 10.2L13.6 10.2Q12.8 10.2 12.86 9.4Z',
};
export const iconSun: IconData = {
  body: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  detail:
    'M12 3v1.25M12 19.75V21M3 12h1.25M19.75 12H21M5.65 5.65l.9.9M17.45 17.45l.9.9M5.65 18.35l.9-.9M17.45 6.55l.9-.9',
};
export const iconMoon: IconData = {
  body: 'M20.2 14.1A8.5 8.5 0 1 1 9.9 3.8a.8.8 0 0 1 1 1.05 6.8 6.8 0 0 0 8.25 8.25.8.8 0 0 1 1.05 1Z',
};

// --- Estado ---

export const iconInfo: IconData = {
  body: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  detail: 'M12 11.5v4.25M12 8.25h.01',
};
export const iconAlert: IconData = {
  body: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  detail: 'M12 7.75v4.75M12 15.9h.01',
};
export const iconWarning: IconData = {
  body: 'M10.33 4.96Q12 2 13.67 4.96L20.73 17.44Q22.4 20.4 19 20.4L5 20.4Q1.6 20.4 3.27 17.44Z',
  detail: 'M12 9v4.25M12 16.75h.01',
};
