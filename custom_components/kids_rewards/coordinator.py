"""Consulta periódica de /hoy (DD-15, DD-33)."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import ApiKidsRewards, ErrorApi, ErrorConexion
from .const import CONF_FAMILIA_ID, CONF_INTERVALO, DOMAIN, INTERVALO_POR_DEFECTO, intervalo

_LOGGER = logging.getLogger(__name__)

type KidsRewardsConfigEntry = ConfigEntry[CoordinadorHoy]


class CoordinadorHoy(DataUpdateCoordinator[dict[str, Any]]):
    """Guarda la última respuesta de /hoy. Un 304 conserva los datos anteriores."""

    config_entry: KidsRewardsConfigEntry

    def __init__(self, hass: HomeAssistant, entrada: KidsRewardsConfigEntry, api: ApiKidsRewards) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entrada,
            name=DOMAIN,
            update_interval=intervalo(entrada.options.get(CONF_INTERVALO, INTERVALO_POR_DEFECTO)),
        )
        self.api = api
        self.familia_id: str = entrada.data[CONF_FAMILIA_ID]

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            datos = await self.api.hoy(self.familia_id)
        except ErrorApi as e:
            if e.estado in (401, 403):
                raise ConfigEntryAuthFailed(e.detalle) from e
            raise UpdateFailed(f"{e.codigo}: {e.detalle}") from e
        except ErrorConexion as e:
            raise UpdateFailed(str(e)) from e
        if datos is None:
            return self.data
        return datos

    def hijo(self, hijo_id: str) -> dict[str, Any] | None:
        """Los datos de hoy de un hijo, o None si ya no está."""
        return next((h for h in (self.data or {}).get("hijos", []) if h["id"] == hijo_id), None)

    async def refrescar_ya(self) -> None:
        """Tras marcar: pide /hoy sin esperar al siguiente intervalo."""
        await self.async_request_refresh()
