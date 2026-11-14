"""Servicio kids_rewards.marcar_tarea: marca un completado de hoy, con PIN si hace falta (D63)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .api import ErrorApi, ErrorConexion
from .const import DOMAIN, SERVICIO_MARCAR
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
        # El código estable (pin_incorrecto, pin_bloqueado, pin_recordado_invalido, ya_marcado…)
        # llega a la tarjeta para que decida qué mostrar.
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="error_api",
            translation_placeholders={"codigo": e.codigo, "detalle": e.detalle},
        ) from e
    except ErrorConexion as e:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="sin_conexion") from e
    await coordinador.refrescar_ya()
    respuesta = {"completado_id": completado.get("id"), "estado": completado.get("estado")}
    if completado.get("pin_recordado"):
        respuesta["pin_recordado"] = completado["pin_recordado"]
    return respuesta


def registrar_servicios(hass: HomeAssistant) -> None:
    async def manejar(llamada: ServiceCall) -> ServiceResponse:
        return await marcar(hass, dict(llamada.data))

    hass.services.async_register(DOMAIN, SERVICIO_MARCAR, manejar, schema=ESQUEMA_MARCAR, supports_response=SupportsResponse.OPTIONAL)
