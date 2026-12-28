export * from '../lib/atoms/phone-input/phone-input.component';
/**
 * `checkE164` va por su nombre: el resto de `phone-utils` son helpers internos y abrirlos los
 * volvería API pública para siempre.
 */
export { checkE164 } from '../lib/atoms/phone-input/phone-utils';
