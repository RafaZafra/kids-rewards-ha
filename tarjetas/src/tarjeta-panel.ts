/**
 * kids-rewards-panel-card: panel familiar. Una columna por hijo con sus
 * tareas de hoy; pulsar «Hecho» marca la tarea, pidiendo el PIN si hace falta.
 * Pulsar la marca de una tarea hecha hoy que nadie ha verificado pregunta si se
 * desmarca, si ningún padre la ha verificado. Al pulsar, la tarea cambia al momento, sin esperar al servidor;
 * si falla, vuelve como estaba y sale el error.
 */

import { LitElement, css, html, nothing } from "lit";

import { base } from "./estilos";
import type { ConfigTarjeta, HomeAssistant } from "./ha";
import { icono } from "./iconos";
import { Marcador, almacenDelNavegador, type PinIntroducido } from "./marcar";
import { avatar, filtrar, hijosDe, rachaPrincipal, type EstadoTarea, type Hijo, type Saldo, type Tarea } from "./modelo";
import { TecladoPin } from "./teclado-pin";
import { nombreDia, t } from "./textos";

interface ConfigPanel extends ConfigTarjeta {
  titulo?: string;
  hijos?: string[];
  mostrar_saldos?: boolean;
  mostrar_rachas?: boolean;
  pictogramas?: "normal" | "grande";
  /** Las tareas hechas bajan al final; si no, todas en el orden que ha fijado la familia. */
  hechas_abajo?: boolean;
  /** 📌 tras el nombre de las tareas obligatorias. */
  marcar_obligatorias?: boolean;
  panel?: string;
}

/** Las tareas en el orden de la familia y, si se pide, las hechas al final (sin cambiar el orden entre ellas). */
export function ordenarTareas(tareas: Tarea[], hechasAbajo: boolean): Tarea[] {
  return hechasAbajo ? [...tareas.filter((t) => t.estado === null), ...tareas.filter((t) => t.estado !== null)] : tareas;
}

type Accion = "marcar" | "desmarcar";

interface PeticionPin {
  hijo: Hijo;
  asignacionId: string;
  accion: Accion;
  mensaje: string;
}

/** Lo que el panel muestra de una tarea antes de que la entidad lo refleje. */
interface Optimista {
  estado: EstadoTarea;
  /** Instante (ms) en que se deja de forzar si la entidad no ha cambiado. */
  hasta: number;
}

/** Segundos que se mantiene el estado optimista si la entidad no llega a reflejarlo. */
const SEGUNDOS_OPTIMISTA = 30;

/**
 * La tarea con el estado optimista mientras la entidad no lo refleje: al marcar, hasta que
 * deja de estar sin hacer; al desmarcar, hasta que vuelve a estar sin hacer.
 */
export function conOptimista(tarea: Tarea, optimista: Optimista | undefined, ahora: number): Tarea {
  if (optimista === undefined || ahora >= optimista.hasta || reflejado(tarea, optimista)) return tarea;
  return { ...tarea, estado: optimista.estado, se_puede_deshacer: optimista.estado !== null || tarea.se_puede_deshacer };
}

function reflejado(tarea: Tarea, optimista: Optimista): boolean {
  return (optimista.estado === null) === (tarea.estado === null);
}

/** Segundos que se ofrece «Desmarcar» antes de volver a la marca. */
const SEGUNDOS_CONFIRMAR = 6;
/** Segundos que se ve la nota de que una tarea solo la desmarca un padre. */
const SEGUNDOS_AVISO = 5;

export function textoSaldo(s: Saldo): string {
  return s.clase === "puntos" ? `⭐ ${s.valor}` : `${s.valor}${s.unidad ? ` ${s.unidad}` : ""}`;
}

export class TarjetaPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _ocupadas: { state: true },
    _errores: { state: true },
    _pin: { state: true },
    _confirmar: { state: true },
    _aviso: { state: true },
    _optimistas: { state: true },
  };

  hass?: HomeAssistant;
  _config: ConfigPanel = { type: "custom:kids-rewards-panel-card" };
  _ocupadas = new Set<string>();
  _errores = new Map<string, string>();
  _pin: PeticionPin | null = null;
  /** La tarea (hijo|asignación) que pregunta si se desmarca. */
  _confirmar: string | null = null;
  _aviso: string | null = null;
  /** Por hijo|asignación, el estado que se muestra antes de que llegue a la entidad. */
  _optimistas = new Map<string, Optimista>();
  private _temporizadorOptimista?: ReturnType<typeof setTimeout>;
  private _temporizadorAviso?: ReturnType<typeof setTimeout>;
  private _ocupadoPin = false;
  private _temporizador?: ReturnType<typeof setTimeout>;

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
        { name: "hechas_abajo", selector: { boolean: {} } },
        { name: "marcar_obligatorias", selector: { boolean: {} } },
        { name: "panel", selector: { text: {} } },
      ],
      computeLabel: (s: { name: string }) => t(undefined, s.name as Parameters<typeof t>[1]),
    };
  }

  setConfig(config: ConfigPanel): void {
    this._config = { mostrar_saldos: true, mostrar_rachas: true, pictogramas: "normal", hechas_abajo: true, marcar_obligatorias: true, ...config };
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

  /** Nota de unos segundos bajo la columna, sin rojo: no es un error del hijo. */
  private avisar(clave: string): void {
    clearTimeout(this._temporizadorAviso);
    this._aviso = clave;
    this._temporizadorAviso = setTimeout(() => (this._aviso = null), SEGUNDOS_AVISO * 1000);
  }

  private preguntar(clave: string | null): void {
    clearTimeout(this._temporizador);
    this._confirmar = clave;
    if (clave !== null) this._temporizador = setTimeout(() => (this._confirmar = null), SEGUNDOS_CONFIRMAR * 1000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._temporizador);
    clearTimeout(this._temporizadorOptimista);
  }

  private optimista(clave: string, estado: EstadoTarea | undefined): void {
    const resto = new Map(this._optimistas);
    if (estado === undefined) resto.delete(clave);
    else resto.set(clave, { estado, hasta: Date.now() + SEGUNDOS_OPTIMISTA * 1000 });
    this._optimistas = resto;
    // Para volver a pintar al caducar, aunque Home Assistant no mande nada.
    clearTimeout(this._temporizadorOptimista);
    if (resto.size > 0) this._temporizadorOptimista = setTimeout(() => this.limpiarOptimistas(), SEGUNDOS_OPTIMISTA * 1000 + 100);
  }

  /** Quita los optimistas que la entidad ya refleja o que han caducado (los de una petición en curso se quedan). */
  private limpiarOptimistas(): void {
    if (this._optimistas.size === 0 || this.hass === undefined) return;
    const ahora = Date.now();
    const tareas = new Map<string, Tarea>();
    for (const h of hijosDe(this.hass)) for (const x of h.tareas) tareas.set(`${h.id}|${x.asignacion_id}`, x);
    const resto = new Map(
      [...this._optimistas].filter(([clave, o]) => {
        if (this._ocupadas.has(clave)) return true;
        const tarea = tareas.get(clave);
        return tarea !== undefined && ahora < o.hasta && !reflejado(tarea, o);
      }),
    );
    if (resto.size !== this._optimistas.size) this._optimistas = resto;
  }

  willUpdate(cambios: Map<string, unknown>): void {
    if (cambios.has("hass")) this.limpiarOptimistas();
  }

  private async marcar(hijo: Hijo, tarea: Tarea, pin?: PinIntroducido, accion: Accion = "marcar"): Promise<void> {
    const clave = `${hijo.id}|${tarea.asignacion_id}`;
    this.preguntar(null);
    this._ocupadas = new Set(this._ocupadas).add(clave);
    this._errores.delete(hijo.id);
    if (pin !== undefined) this._ocupadoPin = true;
    // Al momento, sin esperar al servidor: si falla, se deshace más abajo.
    this.optimista(clave, accion === "marcar" ? "aprobado" : null);
    try {
      const r =
        accion === "marcar"
          ? await this.marcador.marcar(hijo, tarea.asignacion_id, pin)
          : await this.marcador.desmarcar(hijo, tarea.asignacion_id, pin);
      if (r.ok) {
        this._pin = null;
        // Si pide verificación, ⏳ en lugar de ✓.
        if (accion === "marcar") this.optimista(clave, r.estado === "pendiente" ? "pendiente" : "aprobado");
        return;
      }
      if (accion === "marcar" && r.codigo === "ya_marcado") {
        // Ya estaba hecha (otro toque u otro dispositivo): se queda hecha, sin error.
        this._pin = null;
        return;
      }
      this.optimista(clave, undefined);
      if (r.codigo === "pin_necesario" || (pin !== undefined && r.codigo.startsWith("pin_"))) {
        this._pin = { hijo, asignacionId: tarea.asignacion_id, accion, mensaje: pin !== undefined ? r.detalle : "" };
        this.renderRoot.querySelector<TecladoPin>("kr-teclado-pin")?.reiniciar();
        return;
      }
      this._pin = null;
      this._errores = new Map(this._errores).set(hijo.id, r.detalle || t(this.hass, accion === "marcar" ? "error" : "error_desmarcar"));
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
    if (tarea !== undefined) void this.marcar(peticion.hijo, tarea, e.detail, peticion.accion);
  }

  render() {
    if (this.hass === undefined) return nothing;
    const hijos = filtrar(hijosDe(this.hass), this._config.hijos);
    const dia = hijos.find((h) => h.dia !== null)?.dia ?? null;
    // Con un solo hijo y sin título propio, la cabecera es la del hijo, con la fecha.
    const solo = hijos.length === 1 && !this._config.titulo;
    return html`
      <ha-card>
        ${solo
          ? nothing
          : html`<div class="cabecera">
              <span class="titulo">${this._config.titulo || t(this.hass, "tareas_hoy")}</span>
              <span class="dia">${nombreDia(this.hass, dia)}</span>
            </div>`}
        ${hijos.length === 0
          ? html`<p class="vacio">${t(this.hass, "sin_hijos")}</p>`
          : html`<div class="columnas">${hijos.map((h) => this.columna(h, solo ? nombreDia(this.hass, dia) : null))}</div>`}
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

  private columna(hijo: Hijo, dia: string | null) {
    const racha = this._config.mostrar_rachas ? rachaPrincipal(hijo) : null;
    const saldos = this._config.mostrar_saldos ? hijo.saldos.map(textoSaldo) : [];
    const error = this._errores.get(hijo.id);
    return html`
      <section class="columna">
        <div class="hijo">
          <span class="avatar">${avatar(hijo)}</span>
          <div class="datos-hijo">
            <div class="nombre">${hijo.nombre}</div>
            <div class="resumen">${[...saldos, ...(racha ? [`🔥 ${racha.longitud}`] : [])].join(" · ")}</div>
          </div>
          ${dia !== null ? html`<span class="dia">${dia}</span>` : nothing}
        </div>
        ${hijo.tareas.length === 0 ? html`<p class="vacio">${t(this.hass, "sin_tareas")}</p>` : nothing}
        ${ordenarTareas(
          hijo.tareas.map((x) => conOptimista(x, this._optimistas.get(`${hijo.id}|${x.asignacion_id}`), Date.now())),
          this._config.hechas_abajo !== false,
        ).map((tarea) => this.fila(hijo, tarea))}
        ${this._aviso?.startsWith(`${hijo.id}|`) ? html`<p class="aviso" role="status">${t(this.hass, "solo_padres")}</p>` : nothing}
        ${error ? html`<p class="error" role="alert">${error}</p>` : nothing}
      </section>
    `;
  }

  private fila(hijo: Hijo, tarea: Tarea) {
    const clave = `${hijo.id}|${tarea.asignacion_id}`;
    const ocupada = this._ocupadas.has(clave);
    return html`
      <div class="tarea ${tarea.estado ?? ""} ${this._config.pictogramas === "grande" ? "grande" : ""}">
        <span class="picto" aria-hidden="true">${tarea.pictograma ?? "•"}</span>
        <span class="nombre-tarea"
          >${tarea.nombre}${tarea.es_obligatoria && this._config.marcar_obligatorias !== false
            ? html` <span class="obligatoria" role="img" title=${t(this.hass, "obligatoria")} aria-label=${t(this.hass, "obligatoria")}>📌</span>`
            : nothing}</span
        >
        ${tarea.estado === null
          ? html`<button
              class="marcar"
              ?disabled=${ocupada}
              aria-label=${`${t(this.hass, "marcar")}: ${tarea.nombre}`}
              title=${t(this.hass, "marcar")}
              @click=${() => this.marcar(hijo, tarea)}
            >
              ${ocupada ? "…" : html`${icono("check")}<span class="texto-boton">${t(this.hass, "marcar")}</span>`}
            </button>`
          : this._confirmar === clave
            ? html`<span class="confirmar">
                <button
                  class="desmarcar"
                  aria-label=${`${t(this.hass, "desmarcar")}: ${tarea.nombre}`}
                  title=${t(this.hass, "desmarcar")}
                  @click=${() => this.marcar(hijo, tarea, undefined, "desmarcar")}
                >
                  ${icono("deshacer", 16)}<span class="texto-boton">${t(this.hass, "desmarcar")}</span>
                </button>
                <button class="no" aria-label=${t(this.hass, "cancelar")} @click=${() => this.preguntar(null)}>✕</button>
              </span>`
            : this.marca(tarea, clave, ocupada)}
      </div>
    `;
  }

  /** ✓ o ⏳. Si el panel puede desmarcarla, es un botón que pregunta antes. */
  private marca(tarea: Tarea, clave: string, ocupada: boolean) {
    const pendiente = tarea.estado === "pendiente";
    const texto = t(this.hass, pendiente ? "pendiente" : "hecha");
    // Mientras responde el servidor, la marca ya se ve (optimista), pero no se puede tocar.
    const simbolo = pendiente ? "⏳" : "✓";
    if (!tarea.se_puede_deshacer) {
      // La marcó o verificó un padre, y desde el panel ya no se deshace: candado y, al tocarla, una nota que lo explica.
      const titulo = `${texto} · ${t(this.hass, "verificada")}`;
      return html`<button class="marca bloqueada ${pendiente ? "pendiente" : "hecha"}" title=${titulo} aria-label=${titulo} @click=${() => this.avisar(clave)}>
        ${simbolo}${icono("candado", 12)}
      </button>`;
    }
    const titulo = `${texto} · ${t(this.hass, "pulsa_desmarcar")}`;
    return html`<button
      class="marca boton ${pendiente ? "pendiente" : "hecha"}"
      title=${titulo}
      aria-label=${titulo}
      ?disabled=${ocupada}
      @click=${() => this.preguntar(clave)}
    >
      ${simbolo}
    </button>`;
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
        container-type: inline-size;
      }
      .hijo {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 4px;
      }
      .datos-hijo {
        flex: 1;
        min-width: 0;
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
      .obligatoria {
        font-size: 0.8em;
      }
      .nombre-tarea {
        flex: 1;
        min-width: 0;
        line-height: 1.25;
        overflow-wrap: anywhere;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .marca {
        flex: none;
        width: 40px;
        min-height: 36px;
        text-align: center;
        font-size: 20px;
        font-weight: 700;
      }
      .marca.hecha {
        color: var(--kr-hoja);
      }
      .marca.boton {
        border: none;
        border-radius: 999px;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }
      .marca.bloqueada {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 1px;
        width: auto;
        min-width: 40px;
        padding: 0 4px;
        border: none;
        background: none;
        font-family: inherit;
        cursor: pointer;
      }
      .marca.bloqueada .icono {
        color: var(--kr-texto-suave);
        margin-top: 6px;
      }
      .aviso {
        margin: 4px 0 0;
        padding: 8px 12px;
        border-radius: 12px;
        background: var(--kr-fondo-tarea);
        color: var(--kr-texto-suave);
        font-size: 14px;
      }
      .marca.boton:hover {
        background: var(--kr-fondo-tarea);
      }
      .marcar,
      .desmarcar,
      .no {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 40px;
        padding: 0 14px 0 12px;
        border: none;
        border-radius: 12px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      /* Sin sitio (móvil o columna estrecha): botón cuadrado solo con el icono; el texto queda
         en aria-label y title. Mismo criterio que la app. */
      @container (max-width: 279px) {
        .marcar,
        .desmarcar {
          width: 40px;
          padding: 0;
        }
        .texto-boton {
          display: none;
        }
      }
      @media (max-width: 600px) {
        .marcar,
        .desmarcar {
          width: 40px;
          padding: 0;
        }
        .texto-boton {
          display: none;
        }
      }
      .marcar {
        background: var(--kr-hoja);
        color: #fff;
      }
      .marcar:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .confirmar {
        display: flex;
        gap: 4px;
        flex: none;
      }
      .desmarcar {
        background: transparent;
        color: var(--kr-texto);
        box-shadow: inset 0 0 0 1.5px var(--kr-texto-suave);
      }
      .no {
        width: 40px;
        padding: 0;
        background: transparent;
        color: var(--kr-texto-suave);
      }
      .vacio {
        color: var(--kr-texto-suave);
        margin: 4px 0;
      }
    `,
  ];
}
