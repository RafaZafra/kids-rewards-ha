"""Entidades, servicio marcar_tarea y lista de tareas."""

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from pytest_homeassistant_custom_component.common import async_capture_events

from custom_components.kids_rewards.const import DOMAIN, EVENTO_TAREA_MARCADA, EVENTO_VERIFICACION_PENDIENTE

from .conftest import CAMA, FAMILIA, LUCIA, URL

RUTA_HOY = f"{URL}/api/v1/familias/{FAMILIA}/hoy"
RUTA_MARCAR = f"{URL}/api/v1/familias/{FAMILIA}/completados"
RUTA_ANULAR = f"{RUTA_MARCAR}/c2/anular"


async def cargar(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    aioclient_mock.get(RUTA_HOY, json=hoy, headers={"ETag": '"v1"'})
    entrada.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entrada.entry_id)
    await hass.async_block_till_done()


async def test_crea_los_sensores_y_la_lista_de_cada_hijo(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)

    assert hass.states.get("sensor.lucia_estrellas").state == "128"
    tareas = hass.states.get("sensor.lucia_tareas_hoy")
    assert tareas.state == "1"
    assert tareas.attributes["total"] == 2
    assert tareas.attributes["tareas"][0]["asignacion_id"] == CAMA
    assert hass.states.get("sensor.lucia_racha_cama").state == "6"
    assert hass.states.get("todo.lucia").state == "1"  # tareas sin hacer


async def test_marcar_tarea_llama_a_la_api_con_idempotency_key_y_devuelve_el_pin_recordado(
    hass: HomeAssistant, entrada, aioclient_mock, hoy
) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    aioclient_mock.post(RUTA_MARCAR, json={"id": "c1", "estado": "aprobado", "pin_recordado": "kr_pr_x"}, status=201)

    datos = {"hijo_id": LUCIA, "asignacion_id": CAMA, "pin": "1234", "recordar_pin": True, "descripcion_dispositivo": "Panel cocina"}

    respuesta = await hass.services.async_call(DOMAIN, "marcar_tarea", datos, blocking=True, return_response=True)

    assert respuesta == {"completado_id": "c1", "estado": "aprobado", "pin_recordado": "kr_pr_x"}
    llamada = next(c for c in aioclient_mock.mock_calls if c[0] == "POST")
    assert llamada[2] == {"asignacion_id": CAMA, **{k: v for k, v in datos.items() if k != "asignacion_id"}}
    assert llamada[3]["Idempotency-Key"]


async def test_un_error_de_la_api_llega_con_su_codigo(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    aioclient_mock.post(RUTA_MARCAR, status=422, json={"codigo": "pin_incorrecto", "detail": "PIN incorrecto"})

    with pytest.raises(HomeAssistantError) as error:
        await hass.services.async_call(DOMAIN, "marcar_tarea", {"hijo_id": LUCIA, "asignacion_id": CAMA, "pin": "0000"}, blocking=True)

    assert error.value.translation_placeholders["codigo"] == "pin_incorrecto"


async def test_completar_un_elemento_de_la_lista_marca_la_tarea(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    aioclient_mock.post(RUTA_MARCAR, json={"id": "c1", "estado": "aprobado"}, status=201)

    await hass.services.async_call(
        "todo", "update_item", {"item": "Hacer la cama", "status": "completed"}, target={"entity_id": "todo.lucia"}, blocking=True
    )

    assert any(c[0] == "POST" for c in aioclient_mock.mock_calls)


async def test_desmarcar_desde_la_lista_deshace_el_marcado(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    aioclient_mock.post(RUTA_ANULAR, json={"id": "c2", "estado": "anulado"})

    await hass.services.async_call(
        "todo", "update_item", {"item": "Baño", "status": "needs_action"}, target={"entity_id": "todo.lucia"}, blocking=True
    )

    assert any(c[0] == "POST" and str(c[1]) == RUTA_ANULAR for c in aioclient_mock.mock_calls)


async def test_desmarcar_tarea_con_pin(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    aioclient_mock.post(RUTA_ANULAR, json={"id": "c2", "estado": "anulado"})

    respuesta = await hass.services.async_call(
        DOMAIN, "desmarcar_tarea", {"hijo_id": LUCIA, "asignacion_id": "a2", "pin": "1234"}, blocking=True, return_response=True
    )

    assert respuesta == {"completado_id": "c2", "estado": "anulado"}
    llamada = next(c for c in aioclient_mock.mock_calls if c[0] == "POST")
    assert llamada[2] == {"pin": "1234"}
    assert hass.states.get("sensor.lucia_tareas_hoy").attributes["tareas"][1]["se_puede_deshacer"] is True
    assert [t["es_obligatoria"] for t in hass.states.get("sensor.lucia_tareas_hoy").attributes["tareas"]] == [True, False]


async def test_lo_verificado_por_un_padre_no_se_desmarca(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    hoy["hijos"][0]["tareas"][1]["completado"]["se_puede_deshacer"] = False
    await cargar(hass, entrada, aioclient_mock, hoy)

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "desmarcar_tarea", {"hijo_id": LUCIA, "asignacion_id": "a2"}, blocking=True)
    assert not any(c[0] == "POST" for c in aioclient_mock.mock_calls)


async def test_sirve_el_javascript_de_las_tarjetas(hass: HomeAssistant, entrada, aioclient_mock, hoy, hass_client) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)
    cliente = await hass_client()

    respuesta = await cliente.get("/kids_rewards/kids-rewards-cards.js")

    assert respuesta.status == 200
    assert "kids-rewards-panel-card" in await respuesta.text()


async def test_sensor_de_la_familia_con_lo_pendiente_de_verificar(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    await cargar(hass, entrada, aioclient_mock, hoy)

    estado = hass.states.get("sensor.ejemplo_por_verificar")
    assert estado.state == "1"
    assert estado.attributes["hechas_hoy"] == 1
    assert estado.attributes["total_hoy"] == 2
    assert estado.attributes["pendientes"][0] == {
        "completado_id": "c9",
        "hijo_id": LUCIA,
        "hijo": "Lucía",
        "tarea": "Poner la mesa",
        "dia": "2026-11-13",
        "valor": 2,
        "fecha_marcado": "2026-11-13T19:02:11.000Z",
    }


async def test_lanza_eventos_con_lo_nuevo_entre_dos_consultas(hass: HomeAssistant, entrada, aioclient_mock, hoy) -> None:
    marcadas = async_capture_events(hass, EVENTO_TAREA_MARCADA)
    pendientes = async_capture_events(hass, EVENTO_VERIFICACION_PENDIENTE)
    await cargar(hass, entrada, aioclient_mock, hoy)
    assert marcadas == [] and pendientes == []  # la primera carga no avisa de nada

    hoy["hijos"][0]["tareas"][0]["completado"] = {"id": "c1", "estado": "pendiente"}
    hoy["por_verificar"].append(
        {"id": "c1", "hijo_id": LUCIA, "tarea_nombre": "Hacer la cama", "dia": "2026-11-14", "valor": 1,
         "fecha_marcado": "2026-11-14T07:30:00.000Z"}
    )
    visto = []
    hass.bus.async_listen(EVENTO_VERIFICACION_PENDIENTE, lambda _: visto.append(hass.states.get("sensor.ejemplo_por_verificar").state))
    aioclient_mock.clear_requests()
    aioclient_mock.get(RUTA_HOY, json=hoy, headers={"ETag": '"v2"'})
    await entrada.runtime_data.async_refresh()
    await hass.async_block_till_done()

    assert [e.data for e in marcadas] == [
        {
            "familia_id": FAMILIA,
            "hijo_id": LUCIA,
            "hijo": "Lucía",
            "asignacion_id": CAMA,
            "tarea": "Hacer la cama",
            "valor": 1,
            "estado": "pendiente",
        }
    ]
    assert [(e.data["completado_id"], e.data["hijo"], e.data["dia"]) for e in pendientes] == [("c1", "Lucía", "2026-11-14")]
    assert visto == ["2"]  # quien escucha el evento ya ve el sensor al día


async def test_la_segunda_consulta_lleva_un_desfase_al_azar_y_despues_cada_15_segundos(
    hass: HomeAssistant, entrada, aioclient_mock, hoy
) -> None:
    """Para que las casas que arrancan a la vez no consulten todas en el mismo segundo."""
    await cargar(hass, entrada, aioclient_mock, hoy)
    coordinador = entrada.runtime_data

    assert timedelta(seconds=15) <= coordinador.update_interval <= timedelta(seconds=30)

    await coordinador.async_refresh()

    assert coordinador.update_interval == timedelta(seconds=15)
