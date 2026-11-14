import { describe, expect, it } from "vitest";

import { Marcador } from "../src/marcar";
import { hijosDe } from "../src/modelo";
import { AlmacenFalso, hassFalso } from "./hass";

describe("Marcador", () => {
  it("sin PIN, llama al servicio con return_response", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const lucia = hijosDe(hass)[0];

    const r = await new Marcador(hass, new AlmacenFalso(), "Cocina").marcar(lucia, "a-bano-lucia");

    expect(r).toEqual({ ok: true, estado: "aprobado" });
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "call_service", domain: "kids_rewards", service: "marcar_tarea",
      service_data: { hijo_id: "id-lucia", asignacion_id: "a-bano-lucia" }, return_response: true,
    });
  });

  it("con PIN y sin PIN recordado, pide el PIN sin llamar a la API", async () => {
    const { hass, sendMessagePromise } = hassFalso();
    const pablo = hijosDe(hass)[1];

    expect(await new Marcador(hass, new AlmacenFalso(), "Cocina").marcar(pablo, "a-bano-pablo")).toMatchObject({ codigo: "pin_necesario" });
    expect(sendMessagePromise).not.toHaveBeenCalled();
  });

  it("al enviar el PIN con recordar, guarda la credencial y la usa la siguiente vez (D63)", async () => {
    const { hass, sendMessagePromise } = hassFalso(async () => ({ response: { estado: "pendiente", pin_recordado: "kr_pr_1" } }));
    const pablo = hijosDe(hass)[1];
    const almacen = new AlmacenFalso();
    const marcador = new Marcador(hass, almacen, "Cocina");

    await marcador.marcar(pablo, "a-bano-pablo", { pin: "1234", recordar: true });
    await marcador.marcar(pablo, "a-cama-pablo");

    expect(sendMessagePromise.mock.calls[0][0].service_data).toEqual({
      hijo_id: "id-pablo", asignacion_id: "a-bano-pablo", pin: "1234", recordar_pin: true, descripcion_dispositivo: "Cocina",
    });
    expect(sendMessagePromise.mock.calls[1][0].service_data).toEqual({ hijo_id: "id-pablo", asignacion_id: "a-cama-pablo", pin_recordado: "kr_pr_1" });
  });

  it("si el PIN recordado ya no vale, lo olvida y vuelve a pedir el PIN", async () => {
    const { hass } = hassFalso(async () => {
      throw { code: "home_assistant_error", message: "Revocado (pin_recordado_invalido)" };
    });
    const almacen = new AlmacenFalso();
    almacen.setItem("kids-rewards:pin:id-pablo", "kr_pr_viejo");

    const r = await new Marcador(hass, almacen, "Cocina").marcar(hijosDe(hass)[1], "a-bano-pablo");

    expect(r).toMatchObject({ ok: false, codigo: "pin_necesario" });
    expect(almacen.getItem("kids-rewards:pin:id-pablo")).toBeNull();
  });

  it("devuelve el código y el detalle de un error de la API", async () => {
    const { hass } = hassFalso(async () => {
      throw { translation_placeholders: { codigo: "pin_incorrecto", detalle: "PIN incorrecto. Te quedan 4 intentos." } };
    });

    const r = await new Marcador(hass, null, "Cocina").marcar(hijosDe(hass)[1], "a-bano-pablo", { pin: "0000", recordar: false });

    expect(r).toEqual({ ok: false, codigo: "pin_incorrecto", detalle: "PIN incorrecto. Te quedan 4 intentos." });
  });
});
