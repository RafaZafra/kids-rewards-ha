import { describe, expect, it } from "vitest";

import { avatar, filtrar, hijosDe, progreso, rachaPrincipal, type Tarea } from "../src/modelo";
import { hassFalso } from "./hass";

describe("hijosDe", () => {
  it("junta tareas, saldos y rachas de cada hijo en el orden de la familia, solo de la integración", () => {
    const hijos = hijosDe(hassFalso().hass);

    expect(hijos.map((h) => h.nombre)).toEqual(["Lucía", "Pablo"]);
    const lucia = hijos[0];
    expect(lucia.tareas.map((t) => [t.nombre, t.estado])).toEqual([["Cama", "aprobado"], ["Baño", null]]);
    expect(lucia.saldos.map((s) => [s.nombre, s.valor, s.unidad])).toEqual([["Estrellas", 128, null], ["Minutos", 45, "min"]]);
    expect(lucia.rachas).toHaveLength(2);
    expect(hijos[1].pin_activo).toBe(true);
  });

  it("filtra por nombre o por id, sin distinguir mayúsculas", () => {
    const hijos = hijosDe(hassFalso().hass);
    expect(filtrar(hijos, ["PABLO"]).map((h) => h.id)).toEqual(["id-pablo"]);
    expect(filtrar(hijos, ["id-lucia"]).map((h) => h.nombre)).toEqual(["Lucía"]);
    expect(filtrar(hijos, [])).toHaveLength(2);
  });

  it("la racha principal es la más larga de tipo racha, no una penalización", () => {
    expect(rachaPrincipal(hijosDe(hassFalso().hass)[0])?.longitud).toBe(6);
  });

  it("el avatar es el emoji, el del catálogo o, si no está, la inicial", () => {
    const [lucia, pablo] = hijosDe(hassFalso().hass);
    expect(avatar(lucia)).toBe("🦊");
    expect(avatar(pablo)).toBe("🐼");
    expect(avatar({ ...pablo, avatar: "Oso panda" })).toBe("🐼");
    expect(avatar({ ...pablo, avatar: "León" })).toBe("🦁");
    expect(avatar({ ...pablo, avatar: "ornitorrinco" })).toBe("P");
  });
});

describe("progreso", () => {
  const tarea = (es_obligatoria: boolean, hecha: boolean): Tarea => ({
    asignacion_id: "a", nombre: "x", pictograma: null, valor: 1, estado: hecha ? "aprobado" : null, se_puede_deshacer: false, es_obligatoria,
  });

  it("con todas, cuenta todas las tareas del día", () => {
    expect(progreso([tarea(true, true), tarea(true, false), tarea(false, false)])).toEqual({ hechas: 1, total: 3 });
  });

  it("con obligatorias, las opcionales solo cuentan cuando están hechas", () => {
    expect(progreso([tarea(true, true), tarea(true, false), tarea(false, false)], "obligatorias")).toEqual({ hechas: 1, total: 2 });
    expect(progreso([tarea(true, true), tarea(true, false), tarea(false, true)], "obligatorias")).toEqual({ hechas: 2, total: 3 });
  });

  it("sin el dato de la integración, la tarea es obligatoria", () => {
    expect(hijosDe(hassFalso().hass)[0].tareas.map((t) => [t.nombre, t.es_obligatoria])).toEqual([["Cama", true], ["Baño", false]]);
  });
});
