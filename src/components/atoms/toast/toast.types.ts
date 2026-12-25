export type ToastType = 'info' | 'success' | 'warning' | 'error';
/** `soft`: tarjeta teñida del color del tipo. `plain`: tarjeta clara con el ícono a color. */
export type ToastVariant = 'soft' | 'plain';
export type ToastSize = 'sm' | 'md';
export type ToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface ToastAction {
  label: string;
  handler: () => void;
}

export interface ToastOptions {
  type?: ToastType;
  variant?: ToastVariant;
  size?: ToastSize;
  title?: string;
  message: string;
  /** ms antes de cerrarse solo; 0 = no auto-cerrar. */
  duration?: number;
  action?: ToastAction;
}

/** Toast ya creado (con id interno). */
export interface Toast {
  id: number;
  type: ToastType;
  variant: ToastVariant;
  size: ToastSize;
  title?: string;
  message: string;
  action?: ToastAction;
}
