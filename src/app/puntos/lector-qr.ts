import { Component, ElementRef, OnDestroy, output, signal, viewChild } from '@angular/core';
import jsQR from 'jsqr';
import { normalizarCodigo } from '../servicios/club.service';
import { leerPase } from '../servicios/pase';

/** Lee una tarjeta con la cámara, desde una foto o escribiendo el código. */
@Component({
  selector: 'app-lector-qr',
  template: `
    <div class="visor" [class.activo]="activo()">
      <video #video playsinline muted></video>
      @if (!activo()) { <button type="button" class="boton" (click)="encender()">Escanear con la cámara</button> }
    </div>
    @if (activo()) { <button type="button" class="enlace" (click)="apagar()">Apagar cámara</button> }
    <form (submit)="escrito($event, codigo.value)">
      <div class="campo">
        <label for="l-codigo">O escribe el código</label>
        <input #codigo id="l-codigo" autocomplete="off" autocapitalize="characters" placeholder="ACH-XXXX-XXXX">
      </div>
      <button class="boton" type="submit">Buscar</button>
    </form>
    <label class="foto">Leer desde una foto del QR<input type="file" accept="image/*" (change)="foto($event)"></label>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
  `,
  styles: `
    :host { display: grid; gap: 16px; }
    .visor { position: relative; display: grid; place-items: center; aspect-ratio: 4 / 3; border-radius: 2px; background: var(--gris); border: 1px solid var(--linea); overflow: hidden; }
    video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; visibility: hidden; }
    .activo video { visibility: visible; }
    .visor .boton { position: relative; }
    form { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: end; }
    .foto { position: relative; min-height: 44px; display: flex; align-items: center; color: var(--acento); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
    .foto input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .foto:focus-within { outline: 2px solid var(--acento); outline-offset: 3px; }
  `,
})
export class LectorQr implements OnDestroy {
  readonly leido = output<string>();
  protected readonly activo = signal(false);
  protected readonly error = signal('');
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly lienzo = document.createElement('canvas');
  private camara?: MediaStream;
  private reloj = 0;
  private destruido = false;

  protected async encender(): Promise<void> {
    this.error.set('');
    try {
      const camara = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (this.destruido) {
        camara.getTracks().forEach((t) => t.stop());
        return;
      }
      this.camara = camara;
      const v = this.video().nativeElement;
      v.srcObject = camara;
      this.activo.set(true);
      await v.play();
      this.reloj = window.setInterval(() => {
        const texto = this.descifrar(v, v.videoWidth, v.videoHeight);
        if (texto) this.entregar(texto);
      }, 180);
    } catch {
      this.apagar();
      this.error.set('No se pudo usar la cámara. Revisa el permiso del navegador, o escribe el código que aparece debajo del QR.');
    }
  }

  protected apagar(): void {
    clearInterval(this.reloj);
    this.camara?.getTracks().forEach((t) => t.stop());
    this.camara = undefined;
    this.activo.set(false);
  }

  ngOnDestroy(): void {
    this.destruido = true;
    this.apagar();
  }

  protected escrito(e: Event, texto: string): void {
    e.preventDefault();
    this.entregar(texto);
  }

  protected async foto(e: Event): Promise<void> {
    const campo = e.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    campo.value = '';
    if (!archivo) return;
    try {
      const img = await createImageBitmap(archivo);
      const texto = this.descifrar(img, img.width, img.height);
      if (texto) this.entregar(texto);
      else this.error.set('No se encontró un QR en la foto. Acércate más y cuida que no salga borrosa.');
    } catch {
      this.error.set('Ese archivo no se pudo abrir como imagen.');
    }
  }

  private descifrar(origen: CanvasImageSource, ancho: number, alto: number): string | undefined {
    if (!ancho || !alto) return undefined;
    const escala = Math.min(1, 900 / Math.max(ancho, alto));
    const w = (this.lienzo.width = Math.round(ancho * escala));
    const h = (this.lienzo.height = Math.round(alto * escala));
    const c = this.lienzo.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(origen, 0, 0, w, h);
    return jsQR(c.getImageData(0, 0, w, h).data, w, h)?.data;
  }

  private entregar(texto: string): void {
    if (!leerPase(texto) && !normalizarCodigo(texto)) {
      this.error.set('Ese código no es de una tarjeta de El Achiote. Tiene la forma ACH-XXXX-XXXX.');
      return;
    }
    this.error.set('');
    this.apagar();
    this.leido.emit(texto);
  }
}
