/** Lo poco de Home Assistant que usan las tarjetas, sin depender de sus tipos. */

export interface EstadoEntidad {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

export interface EntradaRegistro {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
}

export interface HomeAssistant {
  states: Record<string, EstadoEntidad>;
  entities?: Record<string, EntradaRegistro>;
  locale?: { language: string };
  language?: string;
  connection: { sendMessagePromise<T>(mensaje: Record<string, unknown>): Promise<T> };
}

export interface ConfigTarjeta {
  type: string;
  [clave: string]: unknown;
}
