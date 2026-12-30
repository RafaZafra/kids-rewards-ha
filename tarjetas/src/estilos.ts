/**
 * Estilos comunes. Colores de acento de Huerto, el estilo visual de la app; fondo, texto y tipografía
 * del tema de Home Assistant, para que funcionen en claro y en oscuro. Cada
 * color se puede cambiar desde un tema con --kr-*.
 */

import { css } from "lit";

export const base = css`
  :host {
    --kr-hoja: var(--kr-color-accion, #2f7d4f);
    --kr-hoja-suave: var(--kr-color-accion-suave, rgba(47, 125, 79, 0.14));
    --kr-sol: var(--kr-color-pendiente, #e2a814);
    --kr-sol-suave: var(--kr-color-pendiente-suave, rgba(226, 168, 20, 0.16));
    --kr-error: var(--error-color, #b3261e);
    --kr-texto: var(--primary-text-color, #1f2d24);
    --kr-texto-suave: var(--secondary-text-color, #4c5e52);
    --kr-linea: var(--divider-color, #e1ebdf);
    /* Translúcido: sobre un fondo oscuro no se queda negro ni sobre uno claro desaparece. */
    --kr-fondo-tarea: var(--kr-color-fondo-tarea, rgba(127, 127, 127, 0.14));
    --kr-radio: var(--ha-card-border-radius, 16px);
    --kr-toque: 48px;
  }
  ha-card {
    padding: 16px;
    color: var(--kr-texto);
  }
  .avatar {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 26px;
    background: var(--kr-hoja-suave);
    color: var(--kr-hoja);
    font-weight: 700;
  }
  .avatar.grande {
    width: 56px;
    height: 56px;
    font-size: 32px;
  }
  .nombre {
    font-weight: 700;
    font-size: 18px;
    line-height: 1.2;
  }
  .resumen {
    font-size: 14px;
    color: var(--kr-texto-suave);
    font-variant-numeric: tabular-nums;
  }
  .error {
    color: var(--kr-error);
    font-size: 14px;
  }
`;
