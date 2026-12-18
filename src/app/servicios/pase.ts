import { SEGUNDOS_POR_QR } from '../datos/puntos';

/** Contenido del QR: código de la tarjeta, periodo en que se creó y firma que lo comprueba. */
export interface Pase {
  codigo: string;
  periodo: number;
  firma: string;
}

const FORMATO = /^(ACH-[A-Z2-9]{4}-[A-Z2-9]{4})\.([0-9a-z]{1,10})\.([0-9a-f]{16})$/;

const CODIGO = /^ACH-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

/** Acepta el código como venga: minúsculas, sin guiones o con espacios. */
export function normalizarCodigo(texto: string): string | null {
  const t = texto.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^ACH/, '');
  const codigo = `ACH-${t.slice(0, 4)}-${t.slice(4)}`;
  return CODIGO.test(codigo) ? codigo : null;
}

export const periodoActual = (): number => Math.floor(Date.now() / (SEGUNDOS_POR_QR * 1000));

export function leerPase(texto: string): Pase | null {
  const m = FORMATO.exec(texto.trim());
  return m && { codigo: m[1], periodo: parseInt(m[2], 36), firma: m[3] };
}

export async function firmar(clave: string, codigo: string, periodo: number): Promise<string> {
  const letras = new TextEncoder();
  const llave = await crypto.subtle.importKey('raw', letras.encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const firma = await crypto.subtle.sign('HMAC', llave, letras.encode(`${codigo}.${periodo}`));
  return Array.from(new Uint8Array(firma).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function crearPase(clave: string, codigo: string): Promise<string> {
  const periodo = periodoActual();
  return `${codigo}.${periodo.toString(36)}.${await firmar(clave, codigo, periodo)}`;
}
