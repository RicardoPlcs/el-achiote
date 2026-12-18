import { Component, computed, input, output } from '@angular/core';
import { NEGOCIO } from '../datos/negocio';
import { Copiador } from '../servicios/memoria';

/** Muestra un mensaje terminado y las formas de mandarlo al negocio. */
@Component({
  selector: 'app-mensaje-listo',
  template: `
    <h3>Falta enviarlo</h3>
    <p>Mándalo a <b>{{ negocio.correo }}</b>. El negocio lo recibe hasta que lo envíes desde tu correo.</p>
    <pre>{{ texto() }}</pre>
    <div>
      @if (negocio.whatsapp) { <a class="boton" [href]="whatsapp()" target="_blank" rel="noopener">Enviar por WhatsApp</a> }
      <a class="boton vino" [href]="correo()">Abrir mi correo</a>
      <button class="boton linea" type="button" (click)="copiador.copiar(texto(), 'Mensaje copiado')">{{ copiador.aviso() || 'Copiar mensaje' }}</button>
      <button class="boton linea" type="button" (click)="volver.emit()">Editar</button>
    </div>
  `,
  styles: `
    :host { display: block; color: var(--tinta); }
    h3 { font-size: 24px; }
    p { margin-top: 8px; overflow-wrap: anywhere; }
    pre { margin: 18px 0; padding: 18px; border-radius: 6px; background: var(--masa); font: 16px/1.5 var(--cuerpo); white-space: pre-wrap; overflow-wrap: anywhere; }
    div { display: flex; flex-wrap: wrap; gap: 10px; }
    .boton { flex: 1 1 auto; }
  `,
})
export class MensajeListo {
  readonly asunto = input.required<string>();
  readonly texto = input.required<string>();
  readonly volver = output<void>();
  protected readonly negocio = NEGOCIO;
  protected readonly copiador = new Copiador();
  protected readonly correo = computed(
    () => `mailto:${NEGOCIO.correo}?subject=${encodeURIComponent(this.asunto())}&body=${encodeURIComponent(this.texto())}`,
  );
  protected readonly whatsapp = computed(() => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(this.texto())}`);
}
