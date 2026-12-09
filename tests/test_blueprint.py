"""Blueprint de avisos a los padres: se carga, sustituye sus entradas, busca los móviles y avisa cuando toca."""

from pathlib import Path
from typing import Any

import pytest
from homeassistant.components.automation.config import AUTOMATION_BLUEPRINT_SCHEMA
from homeassistant.components.blueprint.models import Blueprint, BlueprintInputs
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.yaml import load_yaml
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed, async_mock_service

RUTA = Path(__file__).parent.parent / "blueprints/automation/kids_rewards/avisos_padres.yaml"
SENSOR = "sensor.ejemplo_por_verificar"


def movil(hass: HomeAssistant, nombre: str, *, con_notify: bool = True, integracion: str = "mobile_app") -> str:
    """Da de alta un móvil con su rastreador (device_tracker.<nombre>) y, si se pide, su entidad notify."""
    entrada = MockConfigEntry(domain=integracion, title=nombre)
    entrada.add_to_hass(hass)
    dispositivo = dr.async_get(hass).async_get_or_create(config_entry_id=entrada.entry_id, identifiers={(integracion, nombre)}, name=nombre)
    registro = er.async_get(hass)
    objeto = nombre.lower().replace(" ", "_")
    registro.async_get_or_create("device_tracker", integracion, f"{nombre}-t", device_id=dispositivo.id, suggested_object_id=objeto)
    if con_notify:
        registro.async_get_or_create("notify", integracion, f"{nombre}-n", device_id=dispositivo.id, suggested_object_id=objeto)
    return dispositivo.id


def persona(hass: HomeAssistant, nombre: str, *rastreadores: str) -> str:
    hass.states.async_set(f"person.{nombre}", "home", {"device_trackers": list(rastreadores)})
    return f"person.{nombre}"


async def preparar(hass: HomeAssistant, freezer, hora: str, **entradas: Any) -> None:
    """Monta la automatización. Sin personas ni móviles, avisa a Luis, con su móvil."""
    await hass.config.async_set_time_zone("Europe/Madrid")
    freezer.move_to(f"2026-11-14 {hora}+01:00")
    if "personas" not in entradas and "movil" not in entradas:
        movil(hass, "Luis móvil")
        entradas["personas"] = [persona(hass, "luis", "device_tracker.luis_movil")]
    blueprint = Blueprint(load_yaml(RUTA), expected_domain="automation", schema=AUTOMATION_BLUEPRINT_SCHEMA)
    valores = {"por_verificar": SENSOR, **entradas}
    config = BlueprintInputs(blueprint, {"use_blueprint": {"path": "x", "input": valores}}).async_substitute()
    hass.data["kr_avisos"] = (
        async_mock_service(hass, "notify", "send_message"),
        async_mock_service(hass, "notify", "mobile_app_ipad_viejo"),
    )
    assert await async_setup_component(hass, "automation", {"automation": {"id": "avisos", **config}})


def avisos(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Lo que ha salido: título, mensaje y a quién (las entidades notify o el servicio antiguo)."""
    entidades, antiguo = hass.data["kr_avisos"]
    return [{"title": c.data["title"], "message": c.data["message"], "para": sorted(c.data["entity_id"])} for c in entidades] + [
        {"title": c.data["title"], "message": c.data["message"], "para": ["antiguo"]} for c in antiguo
    ]


def pendientes(hass: HomeAssistant, *tareas: tuple[str, str, str]) -> None:
    hass.states.async_set(
        SENSOR,
        str(len(tareas)),
        {
            "dia": "2026-11-14",
            "hechas_hoy": 3,
            "total_hoy": 5,
            "pendientes": [{"hijo": h, "tarea": t, "dia": d} for h, t, d in tareas],
        },
    )


async def disparar(hass: HomeAssistant, hora: str | None = None) -> None:
    """Una tarea nueva por verificar o, con hora, el paso del reloj a esa hora."""
    if hora is None:
        hass.bus.async_fire("kids_rewards_verificacion_pendiente", {"hijo": "Lucía", "tarea": "Poner la mesa"})
    else:
        async_fire_time_changed(hass, dt_util.parse_datetime(f"2026-11-14 {hora}+01:00"))
    await hass.async_block_till_done()


@pytest.mark.parametrize(("hora", "avisa"), [("10:00:00", True), ("23:30:00", False), ("07:59:00", False)])
async def test_al_momento_fuera_de_las_horas_de_silencio(hass: HomeAssistant, freezer, hora, avisa) -> None:
    await preparar(hass, freezer, hora)
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"), ("Pablo", "Cama", "2026-11-13"))

    await disparar(hass)

    esperado = {
        "title": "Tarea por verificar",
        "message": "Lucía ha hecho «Poner la mesa». Tienes 2 por verificar.",
        "para": ["notify.luis_movil"],
    }
    assert avisos(hass) == ([esperado] if avisa else [])


async def test_resumen_diario_a_su_hora_y_sin_aviso_al_momento(hass: HomeAssistant, freezer) -> None:
    await preparar(hass, freezer, "19:59:30", modo="resumen_diario", cada_horas=0)
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"), ("Pablo", "Cama", "2026-11-13"))
    await disparar(hass)
    assert avisos(hass) == []

    freezer.move_to("2026-11-14 20:00:00+01:00")
    await disparar(hass, "20:00:00")

    assert [(a["title"], a["message"]) for a in avisos(hass)] == [
        ("Resumen de hoy", "Tareas hechas: 3 de 5.\nPor verificar (2):\nLucía · Poner la mesa\nPablo · Cama (13/11)")
    ]


@pytest.mark.parametrize(("hora", "avisa"), [("08:00:00", True), ("14:00:00", True), ("11:00:00", False), ("20:00:00", True)])
async def test_recordatorio_cada_seis_horas_desde_el_fin_del_silencio(hass: HomeAssistant, freezer, hora, avisa) -> None:
    await preparar(hass, freezer, "05:00:00", modo="resumen_diario", hora_resumen="21:30:00")
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    freezer.move_to(f"2026-11-14 {hora}+01:00")
    await disparar(hass, hora)

    assert [a["title"] for a in avisos(hass)] == (["Por verificar: 1"] if avisa else [])


async def test_sin_pendientes_no_recuerda(hass: HomeAssistant, freezer) -> None:
    await preparar(hass, freezer, "13:59:30")
    pendientes(hass)

    freezer.move_to("2026-11-14 14:00:00+01:00")
    await disparar(hass, "14:00:00")

    assert avisos(hass) == []


async def test_varios_padres_y_moviles_sueltos_en_un_solo_aviso(hass: HomeAssistant, freezer) -> None:
    """Dos personas (una con dos móviles, otro repetido como suelto) y un rastreador que no es de la app."""
    movil(hass, "Luis móvil")
    ana_movil = movil(hass, "Ana móvil")
    movil(hass, "Tablet")
    movil(hass, "Router", integracion="unifi")
    tablet = movil(hass, "Tablet salón")
    luis = persona(hass, "luis", "device_tracker.luis_movil", "device_tracker.router")
    ana = persona(hass, "ana", "device_tracker.ana_movil", "device_tracker.tablet")
    await preparar(hass, freezer, "10:00:00", personas=[luis, ana], movil=[tablet, ana_movil])
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    await disparar(hass)

    assert [a["para"] for a in avisos(hass)] == [["notify.ana_movil", "notify.luis_movil", "notify.tablet", "notify.tablet_salon"]]


async def test_cambiar_de_movil_solo_pide_cambiar_el_rastreador_de_la_persona(hass: HomeAssistant, freezer) -> None:
    movil(hass, "Luis antiguo")
    movil(hass, "Luis móvil")
    luis = persona(hass, "luis", "device_tracker.luis_antiguo")
    await preparar(hass, freezer, "10:00:00", personas=[luis])
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    persona(hass, "luis", "device_tracker.luis_movil")
    await disparar(hass)

    assert [a["para"] for a in avisos(hass)] == [["notify.luis_movil"]]


async def test_sin_entidad_notify_usa_el_servicio_antiguo(hass: HomeAssistant, freezer) -> None:
    viejo = movil(hass, "iPad viejo", con_notify=False)
    await preparar(hass, freezer, "10:00:00", movil=viejo)
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    await disparar(hass)

    assert [a["para"] for a in avisos(hass)] == [["antiguo"]]


async def test_sin_nadie_a_quien_avisar_no_falla(hass: HomeAssistant, freezer) -> None:
    await preparar(hass, freezer, "10:00:00", personas=[persona(hass, "caleruega")])
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    await disparar(hass)

    assert avisos(hass) == []
