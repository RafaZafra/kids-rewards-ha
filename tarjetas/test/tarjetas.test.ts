import { beforeEach, describe, expect, it } from "vitest";

import "../src/index";
import type { TarjetaHijo } from "../src/tarjeta-hijo";
import { conOptimista, type TarjetaPanel } from "../src/tarjeta-panel";
import { hassFalso } from "./hass";

const esperar = async (el: { updateComplete: Promise<unknown> }) => {
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
};

async function panel(hass = hassFalso().hass, config: Record<string, unknown> = {}) {
  const el = document.createElement("kids-rewards-panel-card") as TarjetaPanel;
  el.setConfig({ type: "custom:kids-rewards-panel-card", ...config });
  el.hass = hass;
  document.body.appendChild(el);
  await esperar(el);
  return el;
}

beforeEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

const nombresTareas = (el: TarjetaPanel) =>
  [...[...el.shadowRoot!.querySelectorAll(".columna")][0].querySelectorAll(".nombre-tarea")].map((n) => n.textContent!.replace(/\s+/g, " ").trim());

describe("kids-rewards-panel-card", () => {
  it("pinta una columna por hijo con saldos, racha y tareas", async () => {
    const el = await panel();
    const raiz = el.shadowRoot!;

    expect([...raiz.querySelectorAll(".columna .nombre")].map((n) => n.textContent)).toEqual(["Lucía", "Pablo"]);
    expect(raiz.querySelector(".columna .resumen")!.textContent).toBe("⭐ 128 · 45 min · 🔥 6");
    expect(raiz.querySelectorAll(".marca.hecha")).toHaveLength(2);
    expect(raiz.querySelector(".dia")!.textContent).toBe("jueves 12");
  });

  it("con un solo hijo no repite «Tareas de hoy»: la fecha va con el hijo", async () => {
    const el = await panel(hassFalso().hass, { hijos: ["Lucía"] });
    const raiz = el.shadowRoot!;

    expect(raiz.querySelector(".cabecera")).toBeNull();
    expect(raiz.querySelector(".hijo .dia")!.textContent).toBe("jueves 12");
    expect((await panel(hassFalso().hass, { hijos: ["Lucía"], titulo: "Lucía" })).shadowRoot!.querySelector(".cabecera")).not.toBeNull();
  });

  it("pulsar la marca de una tarea que se puede deshacer pregunta y desmarca (D74)", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const el = await panel(hass);
    const raiz = el.shadowRoot!;
    expect(raiz.querySelectorAll("button.marca.boton")).toHaveLength(1); // la de Pablo la verificó un padre: candado

    raiz.querySelector<HTMLButtonElement>("button.marca.boton")!.click();
    await esperar(el);
    expect(sendMessagePromise).not.toHaveBeenCalled();
    raiz.querySelector<HTMLButtonElement>("button.desmarcar")!.click();
    await esperar(el);

    expect(sendMessagePromise).toHaveBeenCalledTimes(1);
    expect(sendMessagePromise.mock.calls[0][0]).toMatchObject({
      service: "desmarcar_tarea",
      service_data: { hijo_id: "id-lucia", asignacion_id: "a-cama-lucia" },
    });
  });

  it("una tarea verificada por un padre lleva candado y, al tocarla, lo explica sin pedir confirmar", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const el = await panel(hass);
    const bloqueada = el.shadowRoot!.querySelector<HTMLButtonElement>("button.marca.bloqueada")!;
    expect(bloqueada.querySelector("svg.icono")).not.toBeNull();
    bloqueada.click();
    await esperar(el);

    expect(el.shadowRoot!.querySelector(".aviso")!.textContent).toContain("solo se desmarca desde la app de padres");
    expect(el.shadowRoot!.querySelector("button.desmarcar")).toBeNull();
    expect(sendMessagePromise).not.toHaveBeenCalled();
  });

  it("✕ cancela el desmarcado sin llamar al servicio", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const el = await panel(hass);
    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marca.boton")!.click();
    await esperar(el);
    el.shadowRoot!.querySelector<HTMLButtonElement>("button.no")!.click();
    await esperar(el);

    expect(el.shadowRoot!.querySelector("button.desmarcar")).toBeNull();
    expect(sendMessagePromise).not.toHaveBeenCalled();
  });

  it("las hechas bajan al final, salvo que el panel diga otra cosa (D75)", async () => {
    expect(nombresTareas(await panel())).toEqual(["Baño", "Cama 📌"]);
    expect(nombresTareas(await panel(hassFalso().hass, { hechas_abajo: false }))).toEqual(["Cama 📌", "Baño"]);
  });

  it("marca las obligatorias con 📌, salvo que el panel diga otra cosa", async () => {
    const el = await panel();
    expect(el.shadowRoot!.querySelector(".obligatoria")!.getAttribute("aria-label")).toBe("Obligatoria");
    expect(nombresTareas(await panel(hassFalso().hass, { marcar_obligatorias: false }))).toEqual(["Baño", "Cama"]);
  });

  it("pulsar Hecho llama al servicio", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const el = await panel(hass, { hijos: ["Lucía"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marcar")!.click();
    await esperar(el);

    expect(sendMessagePromise).toHaveBeenCalledTimes(1);
    expect(sendMessagePromise.mock.calls[0][0].service_data).toEqual({ hijo_id: "id-lucia", asignacion_id: "a-bano-lucia" });
  });

  it("con PIN abre el teclado y, con 4 dígitos, marca con el PIN", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const el = await panel(hass, { hijos: ["Pablo"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marcar")!.click();
    await esperar(el);
    const teclado = el.shadowRoot!.querySelector("kr-teclado-pin") as HTMLElement & { updateComplete: Promise<unknown> };
    expect(teclado).not.toBeNull();
    expect(sendMessagePromise).not.toHaveBeenCalled();

    await teclado.updateComplete;
    const teclas = [...teclado.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.tecla")];
    for (const d of ["1", "2", "3", "4"]) teclas.find((b) => b.textContent!.trim() === d)!.click();
    await esperar(el);

    expect(sendMessagePromise.mock.calls[0][0].service_data).toMatchObject({ hijo_id: "id-pablo", pin: "1234", recordar_pin: true });
    expect(el.shadowRoot!.querySelector("kr-teclado-pin")).toBeNull();
  });

  it("si falla, la tarea vuelve a estar sin hacer y sale el error en la columna del hijo", async () => {
    const { hass } = hassFalso(async () => {
      throw { translation_placeholders: { codigo: "sin_conexion", detalle: "Sin conexión con el servidor." } };
    });
    const el = await panel(hass, { hijos: ["Lucía"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marcar")!.click();
    await esperar(el);

    expect(el.shadowRoot!.querySelector(".error")!.textContent).toBe("Sin conexión con el servidor.");
    expect(el.shadowRoot!.querySelector("button.marcar")).not.toBeNull();
  });

  it("pulsar Hecho la marca al momento, sin esperar al servidor", async () => {
    let responder!: (v: unknown) => void;
    const { hass } = hassFalso(() => new Promise((r) => (responder = r)));
    const el = await panel(hass, { hijos: ["Lucía"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marcar")!.click();
    await esperar(el);

    // Sin respuesta aún: ya no hay «Hecho» que volver a pulsar.
    expect(el.shadowRoot!.querySelector("button.marcar")).toBeNull();
    expect(el.shadowRoot!.querySelectorAll(".tarea.aprobado")).toHaveLength(2);

    responder({ response: { estado: "pendiente" } });
    await esperar(el);

    // Pide verificación: ⏳, y sigue sin «Hecho» aunque la entidad aún no haya cambiado.
    expect(el.shadowRoot!.querySelector("button.marcar")).toBeNull();
    expect(el.shadowRoot!.querySelector(".tarea.pendiente")).not.toBeNull();
  });

  it("si ya estaba marcada (ya_marcado), se queda hecha y sin error", async () => {
    const { hass } = hassFalso(async () => {
      throw { translation_placeholders: { codigo: "ya_marcado", detalle: "Ya estaba marcada." } };
    });
    const el = await panel(hass, { hijos: ["Lucía"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marcar")!.click();
    await esperar(el);

    expect(el.shadowRoot!.querySelector(".error")).toBeNull();
    expect(el.shadowRoot!.querySelector("button.marcar")).toBeNull();
  });

  it("desmarcar la deja sin hacer al momento", async () => {
    const { hass } = hassFalso(() => new Promise(() => {}));
    const el = await panel(hass, { hijos: ["Lucía"] });

    el.shadowRoot!.querySelector<HTMLButtonElement>("button.marca.boton")!.click();
    await esperar(el);
    el.shadowRoot!.querySelector<HTMLButtonElement>("button.desmarcar")!.click();
    await esperar(el);

    expect(el.shadowRoot!.querySelectorAll("button.marcar")).toHaveLength(2);
  });
});

describe("kids-rewards-hijo-card", () => {
  it("resume saldos, racha y progreso de hoy", async () => {
    const el = document.createElement("kids-rewards-hijo-card") as TarjetaHijo;
    el.setConfig({ type: "custom:kids-rewards-hijo-card", hijo: "lucía" });
    el.hass = hassFalso().hass;
    document.body.appendChild(el);
    await el.updateComplete;

    const saldos = [...el.shadowRoot!.querySelectorAll(".saldos span")].map((n) => n.textContent!.trim());
    expect(saldos).toEqual(["⭐ 128", "45 min", "🔥 6"]);
    expect(el.shadowRoot!.querySelector(".barra + .resumen")!.textContent!.trim()).toBe("1 de 2 hoy");
    expect(el.shadowRoot!.querySelector("ha-card")!.getAttribute("role")).toBeNull();
  });

  it("oculta saldos y racha, y cuenta las opcionales solo si están hechas", async () => {
    const { hass } = hassFalso();
    // El baño de Lucía pasa a ser opcional y sin hacer: queda 1 de 1.
    const tareas = hass.states["sensor.lucia_tareas_hoy"].attributes.tareas as Array<Record<string, unknown>>;
    tareas[1].es_obligatoria = false;
    const el = document.createElement("kids-rewards-hijo-card") as TarjetaHijo;
    el.setConfig({ type: "custom:kids-rewards-hijo-card", hijo: "lucía", mostrar_saldos: false, mostrar_rachas: false, progreso: "obligatorias" });
    el.hass = hass;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector(".saldos")).toBeNull();
    expect(el.shadowRoot!.querySelector(".barra + .resumen")!.textContent!.trim()).toBe("1 de 1 hoy");
  });

  it("al pulsarla lanza la acción configurada de Home Assistant", async () => {
    const el = document.createElement("kids-rewards-hijo-card") as TarjetaHijo;
    el.setConfig({ type: "custom:kids-rewards-hijo-card", hijo: "lucía", tap_action: { action: "navigate", navigation_path: "/tareas/lucia" } });
    el.hass = hassFalso().hass;
    document.body.appendChild(el);
    await el.updateComplete;
    const acciones: CustomEvent[] = [];
    el.addEventListener("hass-action", (e) => acciones.push(e as CustomEvent));

    const tarjeta = el.shadowRoot!.querySelector("ha-card") as HTMLElement;
    expect(tarjeta.getAttribute("role")).toBe("button");
    tarjeta.click();
    tarjeta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));

    expect(acciones.map((e) => e.detail.action)).toEqual(["tap", "tap"]);
    expect(acciones[0].detail.config.tap_action.navigation_path).toBe("/tareas/lucia");
  });
});

describe("conOptimista", () => {
  const tarea = { asignacion_id: "a", nombre: "Cama", pictograma: null, valor: 1, estado: null, se_puede_deshacer: false, es_obligatoria: true } as const;

  it("muestra el estado optimista hasta que la entidad lo refleja o caduca", () => {
    const o = { estado: "aprobado" as const, hasta: 1000 };
    expect(conOptimista(tarea, o, 0)).toMatchObject({ estado: "aprobado", se_puede_deshacer: true });
    expect(conOptimista({ ...tarea, estado: "pendiente" }, o, 0).estado).toBe("pendiente");
    expect(conOptimista(tarea, o, 1000).estado).toBeNull();
    expect(conOptimista(tarea, undefined, 0).estado).toBeNull();
  });
});
