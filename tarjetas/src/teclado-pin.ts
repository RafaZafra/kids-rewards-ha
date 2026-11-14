/** Teclado de PIN con «recordar en este panel» (W-26). Emite «pin» con {pin, recordar} o «cancelar». */

import { LitElement, css, html, nothing } from "lit";

import type { HomeAssistant } from "./ha";
import { t } from "./textos";

export class TecladoPin extends LitElement {
  static properties = {
    hass: { attribute: false },
    nombre: { type: String },
    avatar: { type: String },
    mensaje: { type: String },
    ocupado: { type: Boolean },
    _pin: { state: true },
    _recordar: { state: true },
  };

  hass?: HomeAssistant;
  nombre = "";
  avatar = "";
  mensaje = "";
  ocupado = false;
  _pin = "";
  _recordar = true;

  /** Tras un error se vuelve a empezar. */
  reiniciar(): void {
    this._pin = "";
  }

  private pulsar(tecla: string): void {
    if (this.ocupado) return;
    if (tecla === "⌫") {
      this._pin = this._pin.slice(0, -1);
      return;
    }
    if (this._pin.length >= 4) return;
    this._pin += tecla;
    if (this._pin.length === 4) {
      this.dispatchEvent(new CustomEvent("pin", { detail: { pin: this._pin, recordar: this._recordar } }));
    }
  }

  render() {
    const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];
    return html`
      <div class="caja" role="dialog" aria-modal="true" aria-label=${t(this.hass, "pin_de", { nombre: this.nombre })}>
        <div class="cabecera">
          <span class="avatar">${this.avatar}</span>
          <span class="titulo">${t(this.hass, "pin_de", { nombre: this.nombre })}</span>
        </div>
        <div class="puntos" aria-hidden="true">
          ${[0, 1, 2, 3].map((i) => html`<i class=${i < this._pin.length ? "on" : ""}></i>`)}
        </div>
        <div class="teclas">
          ${teclas.map((k) =>
            k === ""
              ? html`<span></span>`
              : html`<button
                  class="tecla"
                  ?disabled=${this.ocupado}
                  aria-label=${k === "⌫" ? t(this.hass, "borrar") : k}
                  @click=${() => this.pulsar(k)}
                >
                  ${k}
                </button>`,
          )}
        </div>
        <label class="recordar">
          <input type="checkbox" .checked=${this._recordar} @change=${(e: Event) => (this._recordar = (e.target as HTMLInputElement).checked)} />
          ${t(this.hass, "recordar")}
        </label>
        ${this.mensaje ? html`<p class="mensaje" role="alert">${this.mensaje}</p>` : nothing}
        <button class="cancelar" @click=${() => this.dispatchEvent(new CustomEvent("cancelar"))}>${t(this.hass, "cancelar")}</button>
      </div>
    `;
  }

  static styles = css`
    :host {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(0, 0, 0, 0.35);
      border-radius: var(--ha-card-border-radius, 16px);
      z-index: 2;
    }
    .caja {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      color: var(--primary-text-color, #1f2d24);
      border-radius: 20px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      min-width: 260px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }
    .cabecera {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .avatar {
      font-size: 36px;
    }
    .titulo {
      font-size: 20px;
      font-weight: 700;
    }
    .puntos {
      display: flex;
      gap: 12px;
    }
    .puntos i {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid var(--kr-color-accion, #2f7d4f);
    }
    .puntos i.on {
      background: var(--kr-color-accion, #2f7d4f);
    }
    .teclas {
      display: grid;
      grid-template-columns: repeat(3, 64px);
      gap: 10px;
    }
    .tecla {
      height: 56px;
      border-radius: 14px;
      border: 1px solid var(--divider-color, #e1ebdf);
      background: var(--secondary-background-color, #f5f9f4);
      color: inherit;
      font-size: 24px;
      font-weight: 700;
      cursor: pointer;
    }
    .tecla:active {
      transform: scale(0.96);
    }
    .recordar {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: 15px;
    }
    .recordar input {
      width: 22px;
      height: 22px;
    }
    .mensaje {
      margin: 0;
      color: var(--error-color, #b3261e);
      text-align: center;
      max-width: 240px;
    }
    .cancelar {
      border: none;
      background: none;
      color: var(--secondary-text-color, #4c5e52);
      font-size: 15px;
      min-height: 44px;
      cursor: pointer;
    }
  `;
}
