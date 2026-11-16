import { vi } from "vitest";

import type { HomeAssistant } from "../src/ha";

/** Un Home Assistant con dos hijos: Lucía sin PIN y Pablo con PIN. */
export function hassFalso(respuesta: (mensaje: Record<string, unknown>) => Promise<unknown> = async () => ({ response: { estado: "aprobado" } })) {
  const sendMessagePromise = vi.fn(respuesta);
  const tareas = (hijo: string) => ({
    entity_id: `sensor.${hijo}_tareas_hoy`,
    state: "1",
    attributes: {
      hijo_id: `id-${hijo}`,
      nombre: hijo === "lucia" ? "Lucía" : "Pablo",
      orden: hijo === "lucia" ? 0 : 1,
      dia: "2026-11-12",
      total: 2,
      pin_activo: hijo === "pablo",
      avatar: hijo === "lucia" ? "🦊" : "panda",
      tareas: [
        // La cama de Lucía se puede desmarcar desde el panel; la de Pablo la verificó un padre (D74).
        { asignacion_id: `a-cama-${hijo}`, nombre: "Cama", pictograma: "🛏️", valor: 1, estado: "aprobado", se_puede_deshacer: hijo === "lucia" },
        { asignacion_id: `a-bano-${hijo}`, nombre: "Baño", pictograma: null, valor: 1, estado: null, es_obligatoria: false },
      ],
    },
  });
  const hass: HomeAssistant = {
    locale: { language: "es" },
    connection: { sendMessagePromise: sendMessagePromise as unknown as HomeAssistant["connection"]["sendMessagePromise"] },
    entities: {
      "sensor.otra_cosa": { entity_id: "sensor.otra_cosa", platform: "otra" },
    },
    states: {
      "sensor.pablo_tareas_hoy": tareas("pablo"),
      "sensor.lucia_tareas_hoy": tareas("lucia"),
      "sensor.lucia_estrellas": { entity_id: "sensor.lucia_estrellas", state: "128", attributes: { hijo_id: "id-lucia", metrica_id: "m1", clase: "puntos", nombre: "Estrellas" } },
      "sensor.lucia_minutos": { entity_id: "sensor.lucia_minutos", state: "45", attributes: { hijo_id: "id-lucia", metrica_id: "m2", clase: "cantidad", nombre: "Minutos", unit_of_measurement: "min" } },
      "sensor.lucia_racha_cama": { entity_id: "sensor.lucia_racha_cama", state: "6", attributes: { hijo_id: "id-lucia", regla_id: "r1", nombre: "Cama", tipo: "racha", umbral: 7 } },
      "sensor.lucia_sin_hacer": { entity_id: "sensor.lucia_sin_hacer", state: "9", attributes: { hijo_id: "id-lucia", regla_id: "r2", nombre: "Basura", tipo: "penalizacion" } },
      "sensor.otra_cosa": { entity_id: "sensor.otra_cosa", state: "1", attributes: { hijo_id: "id-lucia", tareas: [] } },
      "light.salon": { entity_id: "light.salon", state: "on", attributes: {} },
    },
  };
  return { hass, sendMessagePromise };
}

export class AlmacenFalso {
  datos = new Map<string, string>();
  getItem(k: string) {
    return this.datos.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.datos.set(k, v);
  }
  removeItem(k: string) {
    this.datos.delete(k);
  }
}
