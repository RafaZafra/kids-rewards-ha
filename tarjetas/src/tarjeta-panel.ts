/**
 * kids-rewards-panel-card: panel familiar (W-27). Una columna por hijo con sus
 * tareas de hoy; pulsar «Marcar» marca la tarea, pidiendo el PIN si hace falta.
 */

import { LitElement, css, html, nothing } from "lit";

import { base } from "./estilos";
import type { ConfigTarjeta, HomeAssistant } from "./ha";
import { Marcador, almacenDelNavegador, type PinIntroducido } from "./marcar";
import { avatar, filtrar, hijosDe, rachaPrincipal, type Hijo, type Saldo, type Tarea } from "./modelo";
import { TecladoPin } from "./teclado-pin";
import { nombreDia, t } from "./textos";

interface ConfigPanel extends ConfigTarjeta {
  titulo?: string;
  hijos?: string[];
  mostrar_saldos?: boolean;
  mostrar_rachas?: boolean;
  pictogramas?: "normal" | "grande";
  panel?: string;
}

interface PeticionPin {
  hijo: Hijo;
  asignacionId: string;
  mensaje: string;
}

export function textoSaldo(s: Saldo): string {
  return s.clase === "puntos" ? `★ ${s.valor}` : `${s.valor}${s.unidad ? ` ${s.unidad}` : ""}`;
}

export class TarjetaPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _ocupadas: { state: true },
    _errores: { state: true },
    _pin: { state: true },
  };

  hass?: HomeAssistant;
  _config: ConfigPanel = { type: "custom:kids-rewards-panel-card" };
  _ocupadas = new Set<string>();
  _errores = new Map<string, string>();
  _pin: PeticionPin | null = null;
  private _ocupadoPin = false;

  static getStubConfig(): ConfigPanel {
    return { type: "custom:kids-rewards-panel-card", mostrar_saldos: true, mostrar_rachas: true };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "titulo", selector: { text: {} } },
        { name: "hijos", selector: { text: { multiple: true } } },
        { name: "mostrar_saldos", selector: { boolean: {} } },
        { name: "mostrar_rachas", selector: { boolean: {} } },
        { name: "pictogramas", selector: { select: { options: ["normal", "grande"], mode: "dropdown" } } },
        { name: "panel", selector: { text: {} } },
      ],
      computeLabel: (s: { name: string }) => t(undefined, s.name as Parameters<typeof t>[1]),
    };
  }

  setConfig(config: ConfigPanel): void {
    this._config = { mostrar_saldos: true, mostrar_rachas: true, pictogramas: "normal", ...config };
  }

  getCardSize(): number {
    return 6;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  private get marcador(): Marcador {
    return new Marcador(this.hass!, almacenDelNavegador(), this._config.panel || "Panel de Home Assistant");
  }

  private async marcar(hijo: Hijo, tarea: Tarea, pin?: PinIntroducido): Promise<void> {
    const clave = `${hijo.id}|${tarea.asignacion_id}`;
    this._ocupadas = new Set(this._ocupadas).add(clave);
    this._errores.delete(hijo.id);
    if (pin !== undefined) this._ocupadoPin = true;
    try {
      const r = await this.marcador.marcar(hijo, tarea.asignacion_id, pin);
      if (r.ok) {
        this._pin = null;
        return;
      }
      if (r.codigo === "pin_necesario" || (pin !== undefined && r.codigo.startsWith("pin_"))) {
        this._pin = { hijo, asignacionId: tarea.asignacion_id, mensaje: pin !== undefined ? r.detalle : "" };
        this.renderRoot.querySelector<TecladoPin>("kr-teclado-pin")?.reiniciar();
        return;
      }
      this._pin = null;
      this._errores = new Map(this._errores).set(hijo.id, r.detalle || t(this.hass, "error"));
    } finally {
      this._ocupadoPin = false;
      const resto = new Set(this._ocupadas);
      resto.delete(clave);
      this._ocupadas = resto;
    }
  }

  private conPin(e: CustomEvent<PinIntroducido>): void {
    const peticion = this._pin;
    if (peticion === null) return;
    const tarea = peticion.hijo.tareas.find((x) => x.asignacion_id === peticion.asignacionId);
    if (tarea !== undefined) void this.marcar(peticion.hijo, tarea, e.detail);
  }

  render() {
    if (this.hass === undefined) return nothing;
    const hijos = filtrar(hijosDe(this.hass), this._config.hijos);
    const dia = hijos.find((h) => h.dia !== null)?.dia ?? null;
    return html`
      <ha-card>
        <div class="cabecera">
          <span class="titulo">${this._config.titulo || t(this.hass, "tareas_hoy")}</span>
          <span class="dia">${nombreDia(this.hass, dia)}</span>
        </div>
        ${hijos.length === 0
          ? html`<p class="vacio">${t(this.hass, "sin_hijos")}</p>`
          : html`<div class="columnas">${hijos.map((h) => this.columna(h))}</div>`}
        ${this._pin !== null
          ? html`<kr-teclado-pin
              .hass=${this.hass}
              .nombre=${this._pin.hijo.nombre}
              .avatar=${avatar(this._pin.hijo)}
              .mensaje=${this._pin.mensaje}
              .ocupado=${this._ocupadoPin}
              @pin=${this.conPin}
              @cancelar=${() => (this._pin = null)}
            ></kr-teclado-pin>`
          : nothing}
      </ha-card>
    `;
  }

  private columna(hijo: Hijo) {
    const racha = this._config.mostrar_rachas ? rachaPrincipal(hijo) : null;
    const saldos = this._config.mostrar_saldos ? hijo.saldos.map(textoSaldo) : [];
    const error = this._errores.get(hijo.id);
    return html`
      <section class="columna">
        <div class="hijo">
          <span class="avatar">${avatar(hijo)}</span>
          <div>
            <div class="nombre">${hijo.nombre}</div>
            <div class="resumen">${[...saldos, ...(racha ? [`🔥 ${racha.longitud}`] : [])].join(" · ")}</div>
          </div>
        </div>
        ${hijo.tareas.length === 0 ? html`<p class="vacio">${t(this.hass, "sin_tareas")}</p>` : nothing}
        ${hijo.tareas.map((tarea) => this.fila(hijo, tarea))}
        ${error ? html`<p class="error" role="alert">${error}</p>` : nothing}
      </section>
    `;
  }

  private fila(hijo: Hijo, tarea: Tarea) {
    const ocupada = this._ocupadas.has(`${hijo.id}|${tarea.asignacion_id}`);
    return html`
      <div class="tarea ${tarea.estado ?? ""} ${this._config.pictogramas === "grande" ? "grande" : ""}">
        <span class="picto" aria-hidden="true">${tarea.pictograma ?? "•"}</span>
        <span class="nombre-tarea">${tarea.nombre}</span>
        ${tarea.estado === "aprobado"
          ? html`<span class="marca hecha" title=${t(this.hass, "hecha")} aria-label=${t(this.hass, "hecha")}>✓</span>`
          : tarea.estado === "pendiente"
            ? html`<span class="marca pendiente" title=${t(this.hass, "pendiente")} aria-label=${t(this.hass, "pendiente")}>⏳</span>`
            : html`<button class="marcar" ?disabled=${ocupada} @click=${() => this.marcar(hijo, tarea)}>
                ${ocupada ? "…" : t(this.hass, "marcar")}
              </button>`}
      </div>
    `;
  }

  static styles = [
    base,
    css`
      ha-card {
        position: relative;
      }
      .cabecera {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 12px;
      }
      .titulo {
        font-size: 22px;
        font-weight: 800;
      }
      .dia {
        color: var(--kr-texto-suave);
        text-transform: capitalize;
      }
      .columnas {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      .columna {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
      }
      .hijo {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 4px;
      }
      .tarea {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: var(--kr-toque);
        padding: 4px 8px 4px 12px;
        border-radius: 12px;
        background: var(--kr-fondo-tarea);
      }
      .tarea.aprobado {
        background: var(--kr-hoja-suave);
      }
      .tarea.pendiente {
        background: var(--kr-sol-suave);
      }
      .picto {
        font-size: 22px;
        width: 28px;
        text-align: center;
      }
      .tarea.grande .picto {
        font-size: 32px;
        width: 40px;
      }
      .nombre-tarea {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .marca {
        width: 40px;
        text-align: center;
        font-size: 20px;
        font-weight: 700;
      }
      .marca.hecha {
        color: var(--kr-hoja);
      }
      .marcar {
        min-height: 40px;
        min-width: 84px;
        padding: 0 14px;
        border: none;
        border-radius: 999px;
        background: var(--kr-hoja);
        color: #fff;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
      }
      .marcar:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .vacio {
        color: var(--kr-texto-suave);
        margin: 4px 0;
      }
    `,
  ];
}
