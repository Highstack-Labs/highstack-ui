import { Directive, computed, inject, input } from '@angular/core';
import { ThemeId, ThemeService } from './theme.service';

/** Tokens de Zinc: es el tema base y no tiene clase propia (ver tokens.css). */
const ZINC = {
  light: { primary: 'oklch(0.205 0.006 285.82)', foreground: 'oklch(0.985 0 0)' },
  dark: { primary: 'oklch(0.92 0.004 286)', foreground: 'oklch(0.21 0.006 285.82)' },
};

/**
 * Pinta su contenido con un tema concreto, sin importar el que esté activo en el sitio.
 * Así las muestras usan los colores reales de tokens.css y no una copia.
 */
@Directive({
  selector: '[appThemeScope]',
  host: {
    '[class]': "id() === 'default' ? '' : 'theme-' + id()",
    '[style.--color-primary]': 'zinc()?.primary',
    '[style.--color-primary-foreground]': 'zinc()?.foreground',
  },
})
export class ThemeScopeDirective {
  readonly id = input.required<ThemeId>({ alias: 'appThemeScope' });

  private readonly theme = inject(ThemeService);
  protected readonly zinc = computed(() =>
    this.id() === 'default' ? ZINC[this.theme.isDark() ? 'dark' : 'light'] : null,
  );
}
