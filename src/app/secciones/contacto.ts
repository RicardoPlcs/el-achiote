import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NEGOCIO, telefonoLegible } from '../datos/negocio';
import { guardar, leer } from '../servicios/memoria';
import { MensajeListo } from './mensaje-listo';

const CLAVE = 'achiote.contacto';

@Component({
  selector: 'app-contacto',
  imports: [ReactiveFormsModule, MensajeListo],
  template: `
    <section id="contacto" class="seccion">
      <div class="ancho rejilla">
        <div>
          <h2>Escríbenos</h2>
          <p class="guia">Para pedidos grandes, facturas, comentarios o cualquier duda sobre el menú.</p>
          <p class="correo"><a [href]="'mailto:' + negocio.correo">{{ negocio.correo }}</a></p>
          @if (negocio.telefono) { <p class="correo"><a [href]="'tel:+52' + negocio.telefono">{{ telefono }}</a></p> }
        </div>
        <div class="hoja">
          @if (mensaje(); as m) {
            <app-mensaje-listo [asunto]="f.controls.motivo.value + ' - ' + f.controls.nombre.value" [texto]="m" (volver)="mensaje.set('')"/>
          } @else {
            <form [formGroup]="f" (ngSubmit)="preparar()" novalidate>
              <div class="campo">
                <label for="c-nombre">Nombre</label>
                <input id="c-nombre" formControlName="nombre" autocomplete="name" aria-describedby="e-nombre">
                @if (falla('nombre')) { <p id="e-nombre" class="error">Escribe tu nombre.</p> }
              </div>
              <div class="campo">
                <label for="c-correo">Correo</label>
                <input id="c-correo" type="email" formControlName="correo" autocomplete="email" aria-describedby="e-correo">
                @if (falla('correo')) { <p id="e-correo" class="error">Escribe un correo válido, como nombre&#64;correo.com.</p> }
              </div>
              <div class="campo todo">
                <label for="c-motivo">Motivo</label>
                <select id="c-motivo" formControlName="motivo">
                  @for (m of motivos; track m) { <option [value]="m">{{ m }}</option> }
                </select>
              </div>
              <div class="campo todo">
                <label for="c-mensaje">Mensaje</label>
                <textarea id="c-mensaje" formControlName="mensaje" aria-describedby="e-mensaje"></textarea>
                @if (falla('mensaje')) { <p id="e-mensaje" class="error">Cuéntanos un poco más, al menos 10 letras.</p> }
              </div>
              <button class="boton todo" type="submit">Preparar mensaje</button>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--gris); border-top: 1px solid var(--linea); }
    .rejilla { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: clamp(32px, 6vw, 80px); }
    .correo { margin-top: 14px; font-size: 18px; overflow-wrap: anywhere; }
    .correo a { color: var(--acento); }
    .hoja { background: #fff; border: 1px solid var(--linea); padding: clamp(20px, 3vw, 36px); }
    form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .todo { grid-column: 1 / -1; }
    form .boton { justify-self: start; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 560px) { form { grid-template-columns: minmax(0, 1fr); } form .boton { justify-self: stretch; } }
  `,
})
export class Contacto {
  protected readonly negocio = NEGOCIO;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly motivos = ['Pedido grande', 'Factura', 'Comentario', 'Otra duda'];
  protected readonly mensaje = signal('');
  protected readonly f = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    correo: ['', [Validators.required, Validators.pattern(/^\S+@\S+\.\S{2,}$/)]],
    motivo: [this.motivos[0]],
    mensaje: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    this.f.patchValue(leer(CLAVE, {}));
    this.f.valueChanges.pipe(takeUntilDestroyed()).subscribe((v) => guardar(CLAVE, v));
  }

  protected falla(campo: 'nombre' | 'correo' | 'mensaje'): boolean {
    const c = this.f.controls[campo];
    return c.invalid && c.touched;
  }

  protected preparar(): void {
    this.f.markAllAsTouched();
    if (this.f.invalid) {
      document.querySelector<HTMLElement>('#contacto .ng-invalid[id]')?.focus();
      return;
    }
    const v = this.f.getRawValue();
    this.mensaje.set(`Hola, soy ${v.nombre.trim()}.\n\n${v.mensaje.trim()}\n\nMotivo: ${v.motivo}\nMi correo: ${v.correo.trim()}`);
  }
}
