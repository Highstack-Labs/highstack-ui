import { Component, inject } from '@angular/core';
import { AlertComponent } from '../../../components/atoms/alert/alert.component';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CheckboxComponent } from '../../../components/atoms/checkbox/checkbox.component';
import { ProgressComponent } from '../../../components/atoms/loading/loading.component';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import { CONTROL_PIECE } from '../../../components/shared/field-styles';
import { CodeBlockComponent } from '../../shared/code-block/code-block.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { ThemeScopeDirective } from '../../shared/theme-scope.directive';
import { ThemeService } from '../../shared/theme.service';

@Component({
  selector: 'app-themes-page',
  imports: [
    AlertComponent,
    BadgeComponent,
    ButtonComponent,
    CheckboxComponent,
    ProgressComponent,
    SegmentedComponent,
    SwitchComponent,
    CodeBlockComponent,
    IconComponent,
    PageHeaderComponent,
    ThemeScopeDirective,
  ],
  templateUrl: './themes.page.html',
})
export class ThemesPage {
  protected readonly theme = inject(ThemeService);
  /** El mismo material de ui-button y ui-switch, para que la miniatura sea fiel. */
  protected readonly piece = CONTROL_PIECE;
  protected readonly modes = [
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
  ];

  // 1. Importar los estilos (incluye los tokens de tema)
  readonly stylesExample = `/* En tu archivo de estilos global (styles.css) */
@import '@highstacklabs2026/ui/styles.css';`;

  // 2. Aplicar el tema con el provider de la librería
  readonly providerExample = `import { ApplicationConfig } from '@angular/core';
import { provideHighstack } from '@highstacklabs2026/ui/providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHighstack({ theme: 'indigo', dark: true }),
    // ...otros providers
  ],
};`;

  // Modo oscuro: clase .dark en el <body>
  readonly darkExample = `<!-- Activa el modo oscuro con la clase .dark en el <body> -->
<body class="dark">           <!-- oscuro -->
<body class="dark theme-indigo"> <!-- oscuro + tema indigo -->

<!-- O alterna con TypeScript -->
document.body.classList.toggle('dark');`;

  // Alternativa: aplicar la clase manualmente
  readonly manualExample = `<!-- O agrega la clase del tema al <body> manualmente -->
<body class="theme-indigo">
  ...
</body>

<!-- Temas disponibles: theme-indigo | theme-teal | theme-violet | theme-rose | theme-orange | theme-cyan | theme-lavender -->
<!-- (sin clase = tema por defecto / Zinc) -->`;
}
