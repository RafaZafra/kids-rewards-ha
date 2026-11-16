/**
 * Los hijos de la familia a partir de las entidades de la integración
 * (sensor.<hijo>_tareas_hoy, saldos y rachas): cada entidad lleva hijo_id.
 */

import type { HomeAssistant } from "./ha";

export type EstadoTarea = "aprobado" | "pendiente" | null;

export interface Tarea {
  asignacion_id: string;
  nombre: string;
  pictograma: string | null;
  valor: number | null;
  estado: EstadoTarea;
  /** Marcada hoy y sin verificar por un padre: el panel puede desmarcarla (D74). */
  se_puede_deshacer: boolean;
  /** Las opcionales solo suman si se hacen; sin el dato (integración antigua), obligatoria. */
  es_obligatoria: boolean;
}

export interface Saldo {
  entity_id: string;
  nombre: string;
  valor: number;
  unidad: string | null;
  clase: string;
}

export interface Racha {
  entity_id: string;
  nombre: string;
  tipo: string;
  longitud: number;
  umbral: number | null;
}

export interface Hijo {
  id: string;
  entity_id: string;
  nombre: string;
  avatar: string | null;
  pin_activo: boolean;
  orden: number;
  dia: string | null;
  tareas: Tarea[];
  saldos: Saldo[];
  rachas: Racha[];
}

const DOMINIO = "kids_rewards";

function esDeLaIntegracion(hass: HomeAssistant, entityId: string): boolean {
  const registro = hass.entities?.[entityId];
  // Sin registro (pruebas o versiones antiguas) se fía de los atributos.
  return registro === undefined || registro.platform === DOMINIO;
}

const texto = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);
const numero = (v: unknown): number | null => (v === null || v === undefined || v === "" || isNaN(Number(v)) ? null : Number(v));

/** Todos los hijos, en el orden de la familia. */
export function hijosDe(hass: HomeAssistant): Hijo[] {
  const hijos = new Map<string, Hijo>();
  const saldos: Array<[string, Saldo]> = [];
  const rachas: Array<[string, Racha]> = [];

  for (const [entityId, e] of Object.entries(hass.states)) {
    if (!entityId.startsWith("sensor.") || !esDeLaIntegracion(hass, entityId)) continue;
    const a = e.attributes;
    const hijoId = texto(a.hijo_id);
    if (hijoId === null) continue;
    if (Array.isArray(a.tareas)) {
      hijos.set(hijoId, {
        id: hijoId,
        entity_id: entityId,
        nombre: texto(a.nombre) ?? texto(a.friendly_name) ?? "",
        avatar: texto(a.avatar),
        pin_activo: a.pin_activo === true,
        orden: numero(a.orden) ?? 0,
        dia: texto(a.dia),
        tareas: (a.tareas as Array<Record<string, unknown>>).map((t) => ({
          asignacion_id: String(t.asignacion_id),
          nombre: String(t.nombre),
          pictograma: texto(t.pictograma),
          valor: numero(t.valor),
          estado: (t.estado === "aprobado" || t.estado === "pendiente" ? t.estado : null) as EstadoTarea,
          se_puede_deshacer: t.se_puede_deshacer === true,
          es_obligatoria: t.es_obligatoria !== false,
        })),
        saldos: [],
        rachas: [],
      });
    } else if (texto(a.metrica_id) !== null && e.state !== "unavailable") {
      saldos.push([hijoId, {
        entity_id: entityId,
        nombre: texto(a.nombre) ?? "",
        valor: numero(e.state) ?? 0,
        unidad: texto(a.unit_of_measurement),
        clase: texto(a.clase) ?? "",
      }]);
    } else if (texto(a.regla_id) !== null && e.state !== "unavailable") {
      rachas.push([hijoId, {
        entity_id: entityId,
        nombre: texto(a.nombre) ?? "",
        tipo: texto(a.tipo) ?? "racha",
        longitud: numero(e.state) ?? 0,
        umbral: numero(a.umbral),
      }]);
    }
  }
  for (const [hijoId, s] of saldos) hijos.get(hijoId)?.saldos.push(s);
  for (const [hijoId, r] of rachas) hijos.get(hijoId)?.rachas.push(r);

  return [...hijos.values()].sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre));
}

/** Los hijos que pide la tarjeta (por nombre o hijo_id), o todos. */
export function filtrar(hijos: Hijo[], cuales: unknown): Hijo[] {
  if (!Array.isArray(cuales) || cuales.length === 0) return hijos;
  const pedidos = cuales.map((c) => String(c).toLocaleLowerCase());
  return hijos.filter((h) => pedidos.includes(h.id.toLocaleLowerCase()) || pedidos.includes(h.nombre.toLocaleLowerCase()));
}

/** La racha que se muestra junto al nombre: la más larga de las de tipo racha. */
export function rachaPrincipal(hijo: Hijo): Racha | null {
  const deRacha = hijo.rachas.filter((r) => r.tipo === "racha");
  return deRacha.reduce<Racha | null>((max, r) => (max === null || r.longitud > max.longitud ? r : max), null);
}

/** Avatares que se pueden elegir, por su identificador en español o en inglés (glosario: nunca una foto). */
const AVATARES: Record<string, string> = {
  zorro: "🦊", fox: "🦊", panda: "🐼", oso_panda: "🐼", rana: "🐸", frog: "🐸", leon: "🦁", lion: "🦁",
  tigre: "🐯", tiger: "🐯", oso: "🐻", bear: "🐻", conejo: "🐰", rabbit: "🐰", gato: "🐱", cat: "🐱",
  perro: "🐶", dog: "🐶", koala: "🐨", pinguino: "🐧", penguin: "🐧", buho: "🦉", owl: "🦉",
  unicornio: "🦄", unicorn: "🦄", dragon: "🐲", pulpo: "🐙", octopus: "🐙", tortuga: "🐢", turtle: "🐢",
  mono: "🐵", monkey: "🐵", cerdo: "🐷", pig: "🐷", vaca: "🐮", cow: "🐮", raton: "🐭", mouse: "🐭",
  pollito: "🐥", chick: "🐥", ballena: "🐳", whale: "🐳", delfin: "🐬", dolphin: "🐬", abeja: "🐝", bee: "🐝",
  mariposa: "🦋", butterfly: "🦋", dinosaurio: "🦖", dinosaur: "🦖", caballo: "🐴", horse: "🐴",
  elefante: "🐘", elephant: "🐘", jirafa: "🦒", giraffe: "🦒",
  futbol: "⚽", football: "⚽", soccer: "⚽", baloncesto: "🏀", basketball: "🏀", tenis: "🎾", tennis: "🎾",
  beisbol: "⚾", baseball: "⚾", rugby: "🏉", voleibol: "🏐", volleyball: "🏐", patinete: "🛴", scooter: "🛴",
  monopatin: "🛹", skateboard: "🛹", bicicleta: "🚲", bicycle: "🚲", bike: "🚲", coche: "🚗", car: "🚗",
  coche_carreras: "🏎️", race_car: "🏎️", moto: "🏍️", motorcycle: "🏍️", cohete: "🚀", rocket: "🚀",
  avion: "✈️", plane: "✈️", barco: "⛵", boat: "⛵", tren: "🚂", train: "🚂", guitarra: "🎸", guitar: "🎸",
  estrella: "⭐", star: "⭐", arcoiris: "🌈", rainbow: "🌈", robot: "🤖", alien: "👽",
  princesa: "👸", princess: "👸", superheroe: "🦸", superhero: "🦸",
};

/** «Oso panda» → «oso_panda»; «León» → «leon». */
function clave(texto: string): string {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

/** El emoji del avatar: un emoji se muestra tal cual, un nombre del catálogo con su emoji y, si no, la inicial del nombre. */
export function avatar(hijo: Hijo): string {
  const a = hijo.avatar;
  if (a !== null && [...a].length <= 2) return a;
  const emoji = a !== null ? AVATARES[clave(a)] : undefined;
  return emoji ?? (hijo.nombre[0] ?? "?").toLocaleUpperCase();
}

export type ModoProgreso = "todas" | "obligatorias";

/**
 * Progreso de hoy. Con "obligatorias", las opcionales solo cuentan cuando están hechas:
 * con dos obligatorias y una hecha, 1 de 2; si además hace una opcional, 2 de 3.
 */
export function progreso(tareas: Tarea[], modo: ModoProgreso = "todas"): { hechas: number; total: number } {
  const cuentan = modo === "obligatorias" ? tareas.filter((x) => x.es_obligatoria || x.estado !== null) : tareas;
  return { hechas: cuentan.filter((x) => x.estado !== null).length, total: cuentan.length };
}
