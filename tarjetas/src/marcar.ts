/**
 * Marcar una tarea con el servicio kids_rewards.marcar_tarea, o deshacerlo con
 * desmarcar_tarea (se deshace si ningún padre la ha verificado). Si el hijo tiene
 * PIN, se usa el PIN recordado de este panel; si no lo hay o ya no vale, se
 * pide el PIN. El PIN recordado se guarda en el navegador del
 * panel, así que cada panel lo recuerda por su cuenta.
 */

import type { HomeAssistant } from "./ha";
import type { Hijo } from "./modelo";

export type Resultado =
  | { ok: true; estado: string }
  | { ok: false; codigo: string; detalle: string };

export interface PinIntroducido {
  pin: string;
  recordar: boolean;
}

interface ErrorServicio {
  code?: string;
  message?: string;
  translation_placeholders?: Record<string, string>;
}

const PREFIJO = "kids-rewards:pin:";

export class Marcador {
  constructor(
    private readonly hass: HomeAssistant,
    private readonly almacen: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null,
    private readonly panel: string,
  ) {}

  recordado(hijoId: string): string | null {
    try {
      return this.almacen?.getItem(PREFIJO + hijoId) ?? null;
    } catch {
      return null;
    }
  }

  /** Sin pin: usa el recordado o pide el PIN (codigo pin_necesario). Con pin: lo envía y, si se pide, lo recuerda. */
  marcar(hijo: Hijo, asignacionId: string, pin?: PinIntroducido): Promise<Resultado> {
    return this.llamar("marcar_tarea", hijo, asignacionId, pin);
  }

  /** Deshace el marcado de hoy, con el mismo manejo del PIN. Al desmarcar no se recuerda un PIN nuevo. */
  desmarcar(hijo: Hijo, asignacionId: string, pin?: PinIntroducido): Promise<Resultado> {
    return this.llamar("desmarcar_tarea", hijo, asignacionId, pin === undefined ? undefined : { ...pin, recordar: false });
  }

  private async llamar(servicio: string, hijo: Hijo, asignacionId: string, pin?: PinIntroducido): Promise<Resultado> {
    const datos: Record<string, unknown> = { hijo_id: hijo.id, asignacion_id: asignacionId };
    if (pin !== undefined) {
      datos.pin = pin.pin;
      if (pin.recordar) {
        datos.recordar_pin = true;
        datos.descripcion_dispositivo = this.panel;
      }
    } else if (hijo.pin_activo) {
      const recordado = this.recordado(hijo.id);
      if (recordado === null) return { ok: false, codigo: "pin_necesario", detalle: "" };
      datos.pin_recordado = recordado;
    }

    try {
      const respuesta = await this.hass.connection.sendMessagePromise<{ response?: Record<string, unknown> }>({
        type: "call_service",
        domain: "kids_rewards",
        service: servicio,
        service_data: datos,
        return_response: true,
      });
      const r = respuesta.response ?? {};
      if (typeof r.pin_recordado === "string") this.guardar(hijo.id, r.pin_recordado);
      return { ok: true, estado: String(r.estado ?? "") };
    } catch (e) {
      const error = e as ErrorServicio;
      const codigo = error.translation_placeholders?.codigo ?? /\((\w+)\)\s*$/.exec(error.message ?? "")?.[1] ?? error.code ?? "error";
      if (codigo === "pin_recordado_invalido") {
        // Revocado o de otro dispositivo: se olvida y se vuelve a pedir el PIN.
        this.olvidar(hijo.id);
        return { ok: false, codigo: "pin_necesario", detalle: "" };
      }
      const detalle = error.translation_placeholders?.detalle ?? error.message ?? "";
      return { ok: false, codigo, detalle };
    }
  }

  private guardar(hijoId: string, credencial: string): void {
    try {
      this.almacen?.setItem(PREFIJO + hijoId, credencial);
    } catch {
      // Sin almacenamiento (modo privado): el PIN se pedirá cada vez.
    }
  }

  private olvidar(hijoId: string): void {
    try {
      this.almacen?.removeItem(PREFIJO + hijoId);
    } catch {
      // Nada que olvidar.
    }
  }
}

export function almacenDelNavegador(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
