/** Iconos de trazo de Huerto, con los mismos trazos que design/huerto.js de la app (caja de 24). */

import { svg } from "lit";

const TRAZOS = {
  check: [svg`<path d="M5 12.5l4.5 4.5L19 7.5" />`],
  deshacer: [svg`<path d="M9 14 4 9l5-5" />`, svg`<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />`],
  candado: [svg`<rect x="5" y="10.5" width="14" height="10" rx="2.5" />`, svg`<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />`],
};

export type NombreIcono = keyof typeof TRAZOS;

export function icono(nombre: NombreIcono, tamano = 20) {
  return svg`<svg class="icono" width=${tamano} height=${tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[nombre]}</svg>`;
}
