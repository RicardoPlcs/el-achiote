import { Component, signal } from '@angular/core';
import { NEGOCIO, telefonoLegible } from '../datos/negocio';
import { guardar, leer } from '../servicios/memoria';
import { MensajeListo } from './mensaje-listo';

const CLAVE = 'achiote.contacto';
const REGLAS = { nombre: /\S/, correo: /^\S+@\S+\.\S{2,}$/, mensaje: /^[^]{10,}$/ };
type Campo = keyof typeof REGLAS;

@Component({
  selector: 'app-contacto',
  imports: [MensajeListo],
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
            <app-mensaje-listo [asunto]="datos().motivo + ' - ' + datos().nombre" [texto]="m" (volver)="mensaje.set('')"/>
          } @else {
            <form (submit)="preparar($event)" (input)="cambiar($event)" (focusout)="tocar($any($event.target).name)" novalidate>
              <div class="campo">
                <label for="c-nombre">Nombre</label>
                <input id="c-nombre" name="nombre" [value]="datos().nombre" [attr.aria-invalid]="falla('nombre')" autocomplete="name" aria-describedby="e-nombre">
                @if (falla('nombre')) { <p id="e-nombre" class="error">Escribe tu nombre.</p> }
              </div>
              <div class="campo">
                <label for="c-correo">Correo</label>
                <input id="c-correo" type="email" name="correo" [value]="datos().correo" [attr.aria-invalid]="falla('correo')" autocomplete="email" aria-describedby="e-correo">
                @if (falla('correo')) { <p id="e-correo" class="error">Escribe un correo válido, como nombre&#64;correo.com.</p> }
              </div>
              <div class="campo todo">
                <label for="c-motivo">Motivo</label>
                <select id="c-motivo" name="motivo">
                  @for (m of motivos; track m) { <option [value]="m" [selected]="m === datos().motivo">{{ m }}</option> }
                </select>
              </div>
              <div class="campo todo">
                <label for="c-mensaje">Mensaje</label>
                <textarea id="c-mensaje" name="mensaje" [value]="datos().mensaje" [attr.aria-invalid]="falla('mensaje')" aria-describedby="e-mensaje"></textarea>
                @if (falla('mensaje')) { <p id="e-mensaje" class="error">Cuéntanos un poco más, al menos 10 letras.</p> }
              </div>
              <button class="boton vino todo" type="submit">Preparar mensaje</button>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    section { background: var(--naranja); }
    .rejilla { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: clamp(32px, 6vw, 88px); }
    .correo { margin-top: 24px; font: 750 clamp(19px, 2.2vw, 25px) var(--titulos); overflow-wrap: anywhere; }
    .hoja { background: #fff; padding: clamp(22px, 3.4vw, 40px); border-radius: 8px; }
    form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
    .todo { grid-column: 1 / -1; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 560px) { form { grid-template-columns: minmax(0, 1fr); } }
  `,
})
export class Contacto {
  protected readonly negocio = NEGOCIO;
  protected readonly telefono = telefonoLegible(NEGOCIO.telefono);
  protected readonly motivos = ['Pedido grande', 'Factura', 'Comentario', 'Otra duda'];
  protected readonly mensaje = signal('');
  protected readonly datos = signal({ nombre: '', correo: '', motivo: this.motivos[0], mensaje: '', ...leer(CLAVE, {}) });
  /** Campos que la persona ya visitó: solo en esos se muestra el error. */
  private readonly tocados = signal<readonly string[]>([]);

  protected cambiar(e: Event): void {
    const campo = e.target as HTMLInputElement;
    this.datos.update((d) => ({ ...d, [campo.name]: campo.value }));
    guardar(CLAVE, this.datos());
  }

  protected tocar(...campos: string[]): void {
    this.tocados.update((t) => [...t, ...campos]);
  }

  protected falla(campo: Campo): boolean {
    return this.tocados().includes(campo) && !REGLAS[campo].test(this.datos()[campo]);
  }

  protected preparar(e: Event): void {
    e.preventDefault();
    const campos = Object.keys(REGLAS) as Campo[];
    this.tocar(...campos);
    const primero = campos.find((c) => this.falla(c));
    if (primero) return document.getElementById(`c-${primero}`)?.focus();
    const v = this.datos();
    this.mensaje.set(`Hola, soy ${v.nombre.trim()}.\n\n${v.mensaje.trim()}\n\nMotivo: ${v.motivo}\nMi correo: ${v.correo.trim()}`);
  }
}
