import { signal } from '@angular/core';
import { FileUploadState } from '../../components/atoms/file-upload/file-upload.component';

/** El sitio no tiene servidor: simula subidas que avanzan poco a poco. */
export class FakeUploads {
  readonly states = signal<ReadonlyMap<File, FileUploadState>>(new Map());
  private readonly timers = new Map<File, ReturnType<typeof setInterval>>();

  start(files: readonly File[]) {
    for (const file of files) {
      this.set(file, { progress: 0 });
      this.timers.set(
        file,
        setInterval(() => {
          const progress = (this.states().get(file)?.progress ?? 0) + 5 + Math.random() * 15;
          this.set(file, { progress: Math.min(100, progress) });
          if (progress >= 100) this.stop(file);
        }, 250),
      );
    }
  }

  cancel(file: File) {
    this.stop(file);
    this.states.update((states) => {
      const next = new Map(states);
      next.delete(file);
      return next;
    });
  }

  destroy() {
    this.timers.forEach((timer) => clearInterval(timer));
  }

  private set(file: File, state: FileUploadState) {
    this.states.update((states) => new Map(states).set(file, state));
  }

  private stop(file: File) {
    clearInterval(this.timers.get(file));
    this.timers.delete(file);
  }
}
