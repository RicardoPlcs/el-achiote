import { Injectable, computed, signal } from '@angular/core';
import { SEMANA } from '../datos/negocio';

export interface DiaDeRecoleccion {
  clave: string;
  etiqueta: string;
  horas: string[];
}

/** Hora de Tlaxcala, sin importar dónde esté el visitante. */
function ahoraEnTlaxcala(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' }));
}

export function formatoHora(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = String(minutos % 60).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'a.m.' : 'p.m.'}`;
}

@Injectable({ providedIn: 'root' })
export class HorarioService {
  /** Minutos que necesita la cocina antes de entregar un pedido. */
  private readonly preparacion = 30;
  private readonly ahora = signal(ahoraEnTlaxcala());

  constructor() {
    setInterval(() => this.ahora.set(ahoraEnTlaxcala()), 20_000);
  }

  readonly hoy = computed(() => this.ahora().getDay());
  private readonly minuto = computed(() => this.ahora().getHours() * 60 + this.ahora().getMinutes());

  readonly abierto = computed(() => {
    const { abre, cierra } = SEMANA[this.hoy()];
    return abre !== null && cierra !== null && this.minuto() >= abre && this.minuto() < cierra;
  });

  readonly estado = computed(() => {
    if (this.abierto()) return `Abierto hasta las ${formatoHora(SEMANA[this.hoy()].cierra!)}`;
    for (let i = 0; i < 8; i++) {
      const dia = SEMANA[(this.hoy() + i) % 7];
      if (dia.abre === null || (i === 0 && this.minuto() >= dia.abre)) continue;
      const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${dia.nombre.toLowerCase()}`;
      return `Cerrado. Abrimos ${cuando} a las ${formatoHora(dia.abre)}`;
    }
    return 'Cerrado';
  });

  /** Próximos días y horas en que se puede recoger un pedido. */
  readonly recoleccion = computed<DiaDeRecoleccion[]>(() => {
    const dias: DiaDeRecoleccion[] = [];
    for (let i = 0; i < 8; i++) {
      const f = new Date(this.ahora());
      f.setDate(f.getDate() + i);
      const { abre, cierra } = SEMANA[f.getDay()];
      if (abre === null || cierra === null) continue;
      const desde = i === 0 ? Math.max(abre, this.minuto()) + this.preparacion : abre + this.preparacion;
      const horas: string[] = [];
      for (let m = Math.ceil(desde / 30) * 30; m <= cierra - 15; m += 30) horas.push(formatoHora(m));
      if (!horas.length) continue;
      const fecha = f.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
      dias.push({
        clave: `${f.getFullYear()}-${f.getMonth() + 1}-${f.getDate()}`,
        etiqueta: i === 0 ? `Hoy, ${fecha}` : i === 1 ? `Mañana, ${fecha}` : fecha,
        horas,
      });
    }
    return dias;
  });
}
