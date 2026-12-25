import { Component, DestroyRef, inject, input, signal, viewChild } from '@angular/core';
import { AvatarComponent } from '../../../components/atoms/avatar/avatar.component';
import { ButtonComponent } from '../../../components/atoms/button/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardFooterComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../components/atoms/card/card.component';
import { CheckboxComponent } from '../../../components/atoms/checkbox/checkbox.component';
import { FileUploadComponent } from '../../../components/atoms/file-upload/file-upload.component';
import { ImageCropperComponent } from '../../../components/atoms/image-cropper/image-cropper.component';
import { InputComponent } from '../../../components/atoms/input/input.component';
import { LabelComponent } from '../../../components/atoms/label/label.component';
import { LoadingOverlayComponent } from '../../../components/atoms/loading/loading.component';
import {
  ModalComponent,
  ModalContentComponent,
  ModalDescriptionComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleComponent,
} from '../../../components/atoms/modal/modal.component';
import { OtpInputComponent } from '../../../components/atoms/otp-input/otp-input.component';
import {
  RadioComponent,
  RadioGroupComponent,
} from '../../../components/atoms/radio/radio.component';
import { SeparatorComponent } from '../../../components/atoms/separator/separator.component';
import { SwitchComponent } from '../../../components/atoms/switch/switch.component';
import { TextareaComponent } from '../../../components/atoms/textarea/textarea.component';
import { TimezoneSelectComponent } from '../../../components/atoms/timezone-select/timezone-select.component';
import { TimepickerComponent } from '../../../components/atoms/timepicker/timepicker.component';
import { ToastService } from '../../../components/atoms/toast/toast.service';
import {
  WeeklyHours,
  WeeklyHoursComponent,
} from '../../../components/atoms/weekly-hours/weekly-hours.component';
import { FakeUploads } from '../../shared/fake-uploads';
import { DemoSize } from './demo-data';

/** Ajustes: perfil, avisos y cambio de plan en un modal. */
@Component({
  selector: 'app-demo-settings',
  imports: [
    AvatarComponent,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardDescriptionComponent,
    CardFooterComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CheckboxComponent,
    FileUploadComponent,
    ImageCropperComponent,
    InputComponent,
    LabelComponent,
    LoadingOverlayComponent,
    ModalComponent,
    ModalContentComponent,
    ModalDescriptionComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleComponent,
    OtpInputComponent,
    RadioComponent,
    RadioGroupComponent,
    SeparatorComponent,
    SwitchComponent,
    TextareaComponent,
    TimepickerComponent,
    TimezoneSelectComponent,
    WeeklyHoursComponent,
  ],
  templateUrl: './demo-settings.component.html',
})
export class DemoSettingsComponent {
  readonly size = input<DemoSize>('md');
  /** Resumen diario por correo. */
  protected readonly digest = signal(true);

  private readonly toast = inject(ToastService);

  protected readonly uploads = new FakeUploads();
  protected readonly saving = signal(false);
  protected readonly planOpen = signal(false);
  protected readonly plan = signal('Pro');
  /** Plan marcado en el modal; solo se aplica al confirmar. */
  protected readonly draft = signal('Pro');

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.uploads.destroy();
      URL.revokeObjectURL(this.logo());
    });
  }

  protected readonly hours = signal<WeeklyHours>(
    Object.fromEntries([1, 2, 3, 4, 5].map((day) => [day, [{ start: '09:00', end: '18:00' }]])),
  );

  // --- Logo ---
  protected readonly logo = signal('/hs-avatar.svg');
  /** El archivo que se está encuadrando; `null` con el modal cerrado. */
  protected readonly framing = signal<File | null>(null);
  private readonly cropper = viewChild<ImageCropperComponent>('cropper');

  protected frame(files: readonly File[]) {
    this.framing.set(files[0] ?? null);
  }

  protected async useLogo() {
    const file = this.framing();
    const cropper = this.cropper();
    if (!file || !cropper?.ready()) return;
    const image = await cropper.crop({ width: 256 });
    URL.revokeObjectURL(this.logo());
    this.logo.set(URL.createObjectURL(image));
    this.framing.set(null);
    this.uploads.start([file]);
  }

  protected save() {
    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      this.toast.success('Tus cambios se guardaron.', { size: this.size() });
    }, 1200);
  }

  // --- Verificación en dos pasos ---
  protected readonly twoStep = signal(false);
  protected readonly codeOpen = signal(false);
  protected readonly code = signal('');
  protected readonly codeError = signal('');

  protected toggleTwoStep(on: boolean) {
    this.twoStep.set(on);
    // Encenderla pide el código; si se cierra sin él, el interruptor vuelve atrás.
    if (on) this.codeOpen.set(true);
    else this.toast.info('La verificación en dos pasos está apagada.', { size: this.size() });
  }

  protected verify(code: string) {
    // Un respiro, como si preguntara al servidor.
    setTimeout(() => this.check(code), 600);
  }

  private check(code: string) {
    if (!this.codeOpen()) return;
    if (code !== '123456') {
      this.codeError.set('Ese código no es. Inténtalo otra vez.');
      this.code.set('');
      return;
    }
    this.verified = true;
    this.codeOpen.set(false);
    this.toast.success('Tu cuenta ahora pide un código al entrar.', {
      size: this.size(),
      title: 'Verificación activa',
    });
  }

  private verified = false;
  protected closeCode() {
    this.twoStep.set(this.verified);
    this.verified = false;
    this.code.set('');
    this.codeError.set('');
  }

  protected openPlan() {
    this.draft.set(this.plan());
    this.planOpen.set(true);
  }

  protected applyPlan() {
    this.plan.set(this.draft());
    this.planOpen.set(false);
    this.toast.success(`Ahora tienes el plan ${this.plan()}.`, {
      title: 'Plan actualizado',
      size: this.size(),
    });
  }
}
