/** Textos de las tarjetas en español e inglés, según el idioma de Home Assistant. */

import type { HomeAssistant } from "./ha";

const ES = {
  tareas_hoy: "Tareas de hoy",
  marcar: "Hecho",
  desmarcar: "Desmarcar",
  hecha: "Hecha",
  verificada: "verificada por un padre",
  solo_padres: "La ha marcado o verificado un padre: solo se desmarca desde la app de padres.",
  pulsa_desmarcar: "pulsa para desmarcar",
  error_desmarcar: "No se ha podido desmarcar",
  pendiente: "Pendiente de verificar",
  sin_tareas: "Hoy no tiene tareas",
  sin_hijos: "No hay hijos: configura la integración Kids Rewards.",
  de_hoy: "{hechas} de {total} hoy",
  dias: "{n} días",
  pin_de: "PIN de {nombre}",
  recordar: "Recordar en este panel",
  cancelar: "Cancelar",
  borrar: "Borrar",
  error: "No se ha podido marcar",
  hijo_no_encontrado: "No se encuentra a {hijo}.",
  // Opciones del editor
  titulo: "Título",
  hijos: "Hijos (vacío: todos)",
  hijo: "Hijo",
  mostrar_saldos: "Mostrar saldos",
  mostrar_rachas: "Mostrar rachas",
  pictogramas: "Tamaño de los pictogramas",
  hechas_abajo: "Las tareas hechas, al final",
  panel: "Nombre de este panel (para recordar el PIN)",
  progreso: "La barra de progreso cuenta",
  progreso_todas: "Todas las tareas",
  progreso_obligatorias: "Las obligatorias y las opcionales hechas",
  sin_obligatorias: "Hoy no tiene tareas obligatorias",
  tap_action: "Al pulsar la tarjeta",
  obligatoria: "Obligatoria",
  marcar_obligatorias: "Marcar las tareas obligatorias con 📌",
};

type Clave = keyof typeof ES;

const EN: Record<Clave, string> = {
  tareas_hoy: "Today's chores",
  marcar: "Done",
  desmarcar: "Undo",
  hecha: "Done",
  verificada: "checked by a parent",
  solo_padres: "A parent marked or checked it: it can only be undone from the parents\u2019 app.",
  pulsa_desmarcar: "tap to undo",
  error_desmarcar: "Could not undo the chore",
  pendiente: "Waiting for a parent",
  sin_tareas: "No chores today",
  sin_hijos: "No children found: set up the Kids Rewards integration.",
  de_hoy: "{hechas} of {total} today",
  dias: "{n} days",
  pin_de: "{nombre}'s PIN",
  recordar: "Remember on this panel",
  cancelar: "Cancel",
  borrar: "Delete",
  error: "Could not mark the chore",
  hijo_no_encontrado: "{hijo} not found.",
  titulo: "Title",
  hijos: "Children (empty: all)",
  hijo: "Child",
  mostrar_saldos: "Show balances",
  mostrar_rachas: "Show streaks",
  pictogramas: "Pictogram size",
  hechas_abajo: "Move done chores to the end",
  panel: "Name of this panel (to remember the PIN)",
  progreso: "The progress bar counts",
  progreso_todas: "All chores",
  progreso_obligatorias: "Required chores and optional ones done",
  sin_obligatorias: "No required chores today",
  tap_action: "Tap action",
  obligatoria: "Required",
  marcar_obligatorias: "Mark required chores with 📌",
};

export function idioma(hass: HomeAssistant | undefined): "es" | "en" {
  const l = hass?.locale?.language ?? hass?.language ?? "es";
  return l.startsWith("es") ? "es" : "en";
}

export function t(hass: HomeAssistant | undefined, clave: Clave, datos: Record<string, string | number> = {}): string {
  const plantilla = (idioma(hass) === "es" ? ES : EN)[clave];
  return plantilla.replace(/\{(\w+)\}/g, (_, k: string) => String(datos[k] ?? ""));
}

/** "jueves 13" a partir del día de la familia (AAAA-MM-DD). */
export function nombreDia(hass: HomeAssistant | undefined, dia: string | null): string {
  if (dia === null) return "";
  const fecha = new Date(`${dia}T12:00:00Z`);
  return new Intl.DateTimeFormat(idioma(hass), { weekday: "long", day: "numeric", timeZone: "UTC" }).format(fecha);
}
