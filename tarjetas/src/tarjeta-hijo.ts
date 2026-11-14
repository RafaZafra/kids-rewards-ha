/** kids-rewards-hijo-card: tarjeta compacta de un hijo (W-28), para paneles pequeños o el móvil. */

import { LitElement, css, html, nothing } from "lit";

import { base } from "./estilos";
import type { ConfigTarjeta, HomeAssistant } from "./ha";
import { avatar, filtrar, hijosDe, rachaPrincipal } from "./modelo";
import { textoSaldo } from "./tarjeta-panel";
import { t } from "./textos";

interface ConfigHijo extends ConfigTarjeta {
  hijo?: string;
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
      schema: [{ name: "hijo", required: true, selector: { text: {} } }],
      computeLabel: () => t(undefined, "hijo"),
    };
  }

  setConfig(config: ConfigHijo): void {
    this._config = config;
  }

  getCardSize(): number {
    return 2;
  }

  render() {
    if (this.hass === undefined) return nothing;
    const hijo = filtrar(hijosDe(this.hass), [this._config.hijo ?? ""])[0];
    if (hijo === undefined) {
      return html`<ha-card><p class="error">${t(this.hass, "hijo_no_encontrado", { hijo: this._config.hijo ?? "" })}</p></ha-card>`;
    }
    const hechas = hijo.tareas.filter((x) => x.estado !== null).length;
    const total = hijo.tareas.length;
    const racha = rachaPrincipal(hijo);
    const resumen = [...hijo.saldos.map(textoSaldo), ...(racha ? [`🔥 ${racha.longitud}`] : [])].join(" · ");
    return html`
      <ha-card>
        <div class="fila">
          <span class="avatar grande">${avatar(hijo)}</span>
          <div class="datos">
            <div class="nombre">${hijo.nombre}</div>
            <div class="resumen">${resumen}</div>
          </div>
        </div>
        ${total > 0
          ? html`<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax=${total} aria-valuenow=${hechas}>
                <span style="width:${Math.round((hechas / total) * 100)}%"></span>
              </div>
              <div class="resumen">${t(this.hass, "de_hoy", { hechas, total })}</div>`
          : html`<div class="resumen">${t(this.hass, "sin_tareas")}</div>`}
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
      }
      .fila {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .nombre {
        font-size: 20px;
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
    `,
  ];
}
