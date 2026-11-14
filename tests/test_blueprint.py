"""Blueprint de avisos a un padre: se carga, sustituye sus entradas y avisa cuando toca."""

from pathlib import Path
from typing import Any

import pytest
from homeassistant.components.automation.config import AUTOMATION_BLUEPRINT_SCHEMA
from homeassistant.components.blueprint.models import Blueprint, BlueprintInputs
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.yaml import load_yaml
from pytest_homeassistant_custom_component.common import async_fire_time_changed, async_mock_service

RUTA = Path(__file__).parent.parent / "blueprints/automation/kids_rewards/avisos_padres.yaml"
SENSOR = "sensor.ejemplo_por_verificar"


def sin_movil(nodo: Any) -> Any:
    """Cambia la notificación al móvil (necesita un dispositivo real) por un servicio de prueba con lo mismo."""
    if isinstance(nodo, list):
        return [sin_movil(n) for n in nodo]
    if isinstance(nodo, dict):
        if nodo.get("domain") == "mobile_app":
            return {"action": "prueba.notificar", "data": {"title": nodo["title"], "message": nodo["message"]}}
        return {k: sin_movil(v) for k, v in nodo.items()}
    return nodo


async def preparar(hass: HomeAssistant, freezer, hora: str, **entradas: Any):
    await hass.config.async_set_time_zone("Europe/Madrid")
    freezer.move_to(f"2026-11-14 {hora}+01:00")
    blueprint = Blueprint(load_yaml(RUTA), expected_domain="automation", schema=AUTOMATION_BLUEPRINT_SCHEMA)
    valores = {"movil": "dispositivo", "por_verificar": SENSOR, **entradas}
    config = BlueprintInputs(blueprint, {"use_blueprint": {"path": "x", "input": valores}}).async_substitute()
    llamadas = async_mock_service(hass, "prueba", "notificar")
    assert await async_setup_component(hass, "automation", {"automation": sin_movil({"id": "avisos", **config})})
    return llamadas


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


@pytest.mark.parametrize(("hora", "avisa"), [("10:00:00", True), ("23:30:00", False), ("07:59:00", False)])
async def test_al_momento_fuera_de_las_horas_de_silencio(hass: HomeAssistant, freezer, hora, avisa) -> None:
    llamadas = await preparar(hass, freezer, hora)
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"), ("Pablo", "Cama", "2026-11-13"))

    hass.bus.async_fire("kids_rewards_verificacion_pendiente", {"hijo": "Lucía", "tarea": "Poner la mesa"})
    await hass.async_block_till_done()

    assert len(llamadas) == (1 if avisa else 0)
    if avisa:
        assert llamadas[0].data["message"] == "Lucía ha hecho «Poner la mesa». Tienes 2 por verificar."


async def test_resumen_diario_a_su_hora_y_sin_aviso_al_momento(hass: HomeAssistant, freezer) -> None:
    llamadas = await preparar(hass, freezer, "19:59:30", modo="resumen_diario", cada_horas=0)
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"), ("Pablo", "Cama", "2026-11-13"))
    hass.bus.async_fire("kids_rewards_verificacion_pendiente", {"hijo": "Lucía", "tarea": "Poner la mesa"})
    await hass.async_block_till_done()
    assert llamadas == []

    freezer.move_to("2026-11-14 20:00:00+01:00")
    async_fire_time_changed(hass, dt_util.now())
    await hass.async_block_till_done()

    assert [c.data["title"] for c in llamadas] == ["Resumen de hoy"]
    mensaje = llamadas[0].data["message"]
    assert mensaje == "Tareas hechas: 3 de 5.\nPor verificar (2):\nLucía · Poner la mesa\nPablo · Cama (13/11)"


@pytest.mark.parametrize(("hora", "avisa"), [("08:00:00", True), ("14:00:00", True), ("11:00:00", False), ("20:00:00", True)])
async def test_recordatorio_cada_seis_horas_desde_el_fin_del_silencio(hass: HomeAssistant, freezer, hora, avisa) -> None:
    llamadas = await preparar(hass, freezer, "05:00:00", modo="resumen_diario", hora_resumen="21:30:00")
    pendientes(hass, ("Lucía", "Poner la mesa", "2026-11-14"))

    freezer.move_to(f"2026-11-14 {hora}+01:00")
    async_fire_time_changed(hass, dt_util.now())
    await hass.async_block_till_done()

    assert [c.data["title"] for c in llamadas] == (["Por verificar: 1"] if avisa else [])


async def test_sin_pendientes_no_recuerda(hass: HomeAssistant, freezer) -> None:
    llamadas = await preparar(hass, freezer, "13:59:30")
    pendientes(hass)

    freezer.move_to("2026-11-14 14:00:00+01:00")
    async_fire_time_changed(hass, dt_util.now())
    await hass.async_block_till_done()

    assert llamadas == []
