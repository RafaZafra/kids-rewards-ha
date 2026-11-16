/**
 * kids-rewards-hijo-card: tarjeta compacta de un hijo (W-28), para paneles pequeños o el móvil.
 * Cabe desde 3 columnas de la cuadrícula: el nombre se ajusta al ancho y, si es muy estrecha,
 * el avatar pasa encima. Al pulsarla hace la acción estándar de Home Assistant (tap_action).
 */

import { LitElement, css, html, nothing } from "lit";

import { base } from "./estilos";
import type { ConfigTarjeta, HomeAssistant } from "./ha";
import { avatar, filtrar, hijosDe, progreso, rachaPrincipal, type ModoProgreso } from "./modelo";
import { textoSaldo } from "./tarjeta-panel";
import { t } from "./textos";

interface ConfigHijo extends ConfigTarjeta {
  hijo?: string;
  mostrar_saldos?: boolean;
  mostrar_rachas?: boolean;
  progreso?: ModoProgreso;
  tap_action?: { action?: string; [clave: string]: unknown };
}

export class TarjetaHijo extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };

  hass?: HomeAssistant;
  _config: ConfigHijo = { type: "custom:kids-rewards-hijo-card" };

  static getStubConfig(hass: HomeAssistant): ConfigHijo {
    return { type: "custom:kids-rewards-hijo-card", hijo: hijosDe(hass)[0]?.nombre ?? "" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "hijo", required: true, selector: { text: {} } },
        { name: "mostrar_saldos", selector: { boolean: {} } },
        { name: "mostrar_rachas", selector: { boolean: {} } },
        {
          name: "progreso",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "todas", label: t(undefined, "progreso_todas") },
                { value: "obligatorias", label: t(undefined, "progreso_obligatorias") },
              ],
            },
          },
        },
        { name: "tap_action", selector: { ui_action: {} } },
      ],
      computeLabel: (s: { name: Parameters<typeof t>[1] }) => t(undefined, s.name),
    };
  }

  setConfig(config: ConfigHijo): void {
    this._config = { mostrar_saldos: true, mostrar_rachas: true, progreso: "todas", ...config };
  }

  getCardSize(): number {
    return 2;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 3, rows: "auto" };
  }

  private get pulsable(): boolean {
    const accion = this._config.tap_action?.action;
    return accion !== undefined && accion !== "none";
  }

  private pulsar(): void {
    if (!this.pulsable) return;
    this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config: this._config, action: "tap" } }));
  }

  private tecla(e: KeyboardEvent): void {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    this.pulsar();
  }

  render() {
    if (this.hass === undefined) return nothing;
    const hijo = filtrar(hijosDe(this.hass), [this._config.hijo ?? ""])[0];
    if (hijo === undefined) {
      return html`<ha-card><p class="error">${t(this.hass, "hijo_no_encontrado", { hijo: this._config.hijo ?? "" })}</p></ha-card>`;
    }
    const { hechas, total } = progreso(hijo.tareas, this._config.progreso);
    const racha = this._config.mostrar_rachas !== false ? rachaPrincipal(hijo) : null;
    const resumen = [...(this._config.mostrar_saldos !== false ? hijo.saldos.map(textoSaldo) : []), ...(racha ? [`🔥 ${racha.longitud}`] : [])];
    const sinTareas = hijo.tareas.length === 0 ? t(this.hass, "sin_tareas") : t(this.hass, "sin_obligatorias");
    const pulsable = this.pulsable;
    return html`
      <ha-card
        class=${pulsable ? "pulsable" : ""}
        role=${pulsable ? "button" : nothing}
        tabindex=${pulsable ? "0" : nothing}
        @click=${this.pulsar}
        @keydown=${this.tecla}
      >
        <div class="fila">
          <span class="avatar grande">${avatar(hijo)}</span>
          <div class="datos">
            <div class="nombre">${hijo.nombre}</div>
            ${resumen.length > 0 ? html`<div class="resumen saldos">${resumen.map((x) => html`<span>${x}</span>`)}</div>` : nothing}
          </div>
        </div>
        ${total > 0
          ? html`<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax=${total} aria-valuenow=${hechas}>
                <span style="width:${Math.round((hechas / total) * 100)}%"></span>
              </div>
              <div class="resumen">${t(this.hass, "de_hoy", { hechas, total })}</div>`
          : html`<div class="resumen">${sinTareas}</div>`}
      </ha-card>
    `;
  }

  static styles = [
    base,
    css`
      ha-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        height: 100%;
        box-sizing: border-box;
        container-type: inline-size;
      }
      ha-card.pulsable {
        cursor: pointer;
      }
      ha-card.pulsable:focus-visible {
        outline: 2px solid var(--kr-hoja);
        outline-offset: 2px;
      }
      .fila {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .datos {
        min-width: 0;
      }
      .nombre {
        font-size: clamp(15px, 9cqi, 20px);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .saldos {
        display: flex;
        flex-wrap: wrap;
        gap: 0 10px;
      }
      .saldos span {
        white-space: nowrap;
      }
      .barra {
        height: 10px;
        border-radius: 999px;
        background: var(--kr-fondo-tarea);
        overflow: hidden;
      }
      .barra span {
        display: block;
        height: 100%;
        background: var(--kr-hoja);
        border-radius: 999px;
      }
      /* Muy estrecha (3 o 4 columnas): el avatar encima y todo centrado. */
      @container (max-width: 190px) {
        .fila {
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .datos {
          width: 100%;
        }
        .resumen {
          text-align: center;
        }
        .saldos {
          justify-content: center;
        }
        .avatar.grande {
          width: 44px;
          height: 44px;
          font-size: 26px;
        }
      }
    `,
  ];
}
