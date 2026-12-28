import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  AvatarComponent,
  AvatarGroupComponent,
} from '../../../components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import { CardComponent, CardContentComponent } from '../../../components/atoms/card/card.component';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { ProgressComponent } from '../../../components/atoms/loading/loading.component';
import { SegmentedComponent } from '../../../components/atoms/segmented/segmented.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import { CodeBlockComponent } from '../../shared/code-block/code-block.component';
import { BrandLockupComponent } from '../../shared/brand/product-mark.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { ThemeService } from '../../shared/theme.service';
import { NAV } from '../../shell/nav';

@Component({
  selector: 'app-installation-page',
  imports: [
    CardComponent,
    CardContentComponent,
    AvatarComponent,
    AvatarGroupComponent,
    BadgeComponent,
    BrandLockupComponent,
    ButtonComponent,
    InputComponent,
    ProgressComponent,
    SegmentedComponent,
    SwitchComponent,
    CodeBlockComponent,
    IconComponent,
  ],
  templateUrl: './installation.page.html',
})
export class InstallationPage {
  protected readonly router = inject(Router);

  /** Salen del menú y de los temas para no quedar viejos al agregar componentes. */
  protected readonly facts = [
    `${NAV.flatMap((g) => g.items).filter((i) => i.route.startsWith('/atoms/')).length} componentes`,
    `${inject(ThemeService).themes.length} temas`,
    'Claro y oscuro',
    'Angular 22',
  ];
  protected readonly plans = [
    { value: 'month', label: 'Mensual' },
    { value: 'year', label: 'Anual' },
  ];

  readonly npmInstallCmd = 'npm install @highstacklabs2026/ui';
  readonly ngUpdateCmd = 'npx ng update @angular/core@22 @angular/cli@22';

  readonly importExample = `import { Component } from '@angular/core';
import { BadgeComponent } from '@highstacklabs2026/ui/badge';
import { ButtonComponent } from '@highstacklabs2026/ui/button';

@Component({
  selector: 'app-mi-componente',
  imports: [ButtonComponent, BadgeComponent],
  template: \`
    <ui-button>Guardar</ui-button>
    <ui-badge color="success">Activo</ui-badge>
  \`,
})
export class MiComponente {}`;

  readonly stylesExample = `/* En tu archivo global de estilos (p. ej. styles.css) */
@import '@highstacklabs2026/ui/styles.css';

/* (Opcional) Re-tematiza redefiniendo los tokens DESPUÉS del import */
:root {
  --color-primary: oklch(0.55 0.2 264);        /* tu color de marca */
  --color-primary-foreground: oklch(0.985 0 0);
  --radius: 0.5rem;
}`;
}
