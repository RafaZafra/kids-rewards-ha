"""Servicios kids_rewards.marcar_tarea y desmarcar_tarea: marcan o deshacen una tarea de hoy, con PIN si hace falta (D63, D74)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .api import ErrorApi, ErrorConexion
from .const import DOMAIN, SERVICIO_DESMARCAR, SERVICIO_MARCAR
from .coordinator import CoordinadorHoy

ESQUEMA_MARCAR = vol.Schema(
    {
        vol.Required("hijo_id"): cv.string,
        vol.Required("asignacion_id"): cv.string,
        vol.Optional("pin"): vol.All(cv.string, vol.Match(r"^\d{4}$")),
        vol.Optional("pin_recordado"): cv.string,
        vol.Optional("recordar_pin", default=False): cv.boolean,
        vol.Optional("descripcion_dispositivo"): vol.All(cv.string, vol.Length(max=100)),
    }
)

ESQUEMA_DESMARCAR = vol.Schema(
    {
        vol.Required("hijo_id"): cv.string,
        vol.Required("asignacion_id"): cv.string,
        vol.Optional("pin"): vol.All(cv.string, vol.Match(r"^\d{4}$")),
        vol.Optional("pin_recordado"): cv.string,
    }
)


def error_api(e: ErrorApi) -> HomeAssistantError:
    # El código estable (pin_incorrecto, pin_bloqueado, pin_recordado_invalido, ya_marcado…)
    # llega a la tarjeta para que decida qué mostrar.
    return HomeAssistantError(
        translation_domain=DOMAIN, translation_key="error_api", translation_placeholders={"codigo": e.codigo, "detalle": e.detalle}
    )


def coordinador_de(hass: HomeAssistant, hijo_id: str) -> CoordinadorHoy:
    """El coordinador de la familia del hijo, entre las entradas cargadas."""
    for entrada in hass.config_entries.async_entries(DOMAIN):
        if entrada.state is ConfigEntryState.LOADED and entrada.runtime_data.hijo(hijo_id) is not None:
            return entrada.runtime_data
    raise ServiceValidationError(translation_domain=DOMAIN, translation_key="hijo_desconocido")


async def marcar(hass: HomeAssistant, datos: dict[str, Any]) -> dict[str, Any]:
    """Marca y refresca. Devuelve el estado del completado y, si se pidió, el PIN recordado."""
    coordinador = coordinador_de(hass, datos["hijo_id"])
    try:
        completado = await coordinador.api.marcar(
            coordinador.familia_id,
            datos["asignacion_id"],
            datos["hijo_id"],
            pin=datos.get("pin"),
            pin_recordado=datos.get("pin_recordado"),
            recordar_pin=datos.get("recordar_pin", False),
            descripcion_dispositivo=datos.get("descripcion_dispositivo"),
        )
    except ErrorApi as e:
        raise error_api(e) from e
    except ErrorConexion as e:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="sin_conexion") from e
    await coordinador.refrescar_ya()
    respuesta = {"completado_id": completado.get("id"), "estado": completado.get("estado")}
    if completado.get("pin_recordado"):
        respuesta["pin_recordado"] = completado["pin_recordado"]
    return respuesta


async def desmarcar(hass: HomeAssistant, datos: dict[str, Any]) -> dict[str, Any]:
    """Deshace el marcado de hoy de una tarea, si nadie lo ha verificado (D74), y refresca."""
    coordinador = coordinador_de(hass, datos["hijo_id"])
    hijo = coordinador.hijo(datos["hijo_id"]) or {}
    tarea = next((t for t in hijo.get("tareas", []) if t["asignacion_id"] == datos["asignacion_id"]), None)
    if tarea is None or not tarea.get("completado"):
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="tarea_desconocida")
    if not tarea["completado"].get("se_puede_deshacer"):
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="sin_desmarcar")
    try:
        completado = await coordinador.api.desmarcar(
            coordinador.familia_id, tarea["completado"]["id"], pin=datos.get("pin"), pin_recordado=datos.get("pin_recordado")
        )
    except ErrorApi as e:
        raise error_api(e) from e
    except ErrorConexion as e:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="sin_conexion") from e
    await coordinador.refrescar_ya()
    return {"completado_id": completado.get("id"), "estado": completado.get("estado")}


def registrar_servicios(hass: HomeAssistant) -> None:
    async def manejar_marcar(llamada: ServiceCall) -> ServiceResponse:
        return await marcar(hass, dict(llamada.data))

    async def manejar_desmarcar(llamada: ServiceCall) -> ServiceResponse:
        return await desmarcar(hass, dict(llamada.data))

    opcional = SupportsResponse.OPTIONAL
    hass.services.async_register(DOMAIN, SERVICIO_MARCAR, manejar_marcar, schema=ESQUEMA_MARCAR, supports_response=opcional)
    hass.services.async_register(DOMAIN, SERVICIO_DESMARCAR, manejar_desmarcar, schema=ESQUEMA_DESMARCAR, supports_response=opcional)
