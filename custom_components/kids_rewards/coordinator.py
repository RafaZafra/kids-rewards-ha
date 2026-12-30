"""Consulta periódica de /hoy; si nada ha cambiado, la API responde 304 sin cuerpo."""

from __future__ import annotations

import logging
import random
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import ApiKidsRewards, ErrorApi, ErrorConexion
from .const import (
    CONF_FAMILIA_ID,
    CONF_INTERVALO,
    DOMAIN,
    EVENTO_TAREA_MARCADA,
    EVENTO_VERIFICACION_PENDIENTE,
    INTERVALO_POR_DEFECTO,
    intervalo,
)

_LOGGER = logging.getLogger(__name__)

type KidsRewardsConfigEntry = ConfigEntry[CoordinadorHoy]


class CoordinadorHoy(DataUpdateCoordinator[dict[str, Any]]):
    """Guarda la última respuesta de /hoy. Un 304 conserva los datos anteriores."""

    config_entry: KidsRewardsConfigEntry

    def __init__(self, hass: HomeAssistant, entrada: KidsRewardsConfigEntry, api: ApiKidsRewards) -> None:
        self._intervalo = intervalo(entrada.options.get(CONF_INTERVALO, INTERVALO_POR_DEFECTO))
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entrada,
            name=DOMAIN,
            update_interval=self._intervalo,
        )
        self.api = api
        self.familia_id: str = entrada.data[CONF_FAMILIA_ID]
        # Desfase aleatorio, de una sola vez, entre la primera consulta y la segunda: así las casas que arrancan
        # a la vez (tras un corte de luz o una actualización) no consultan todas en el mismo segundo.
        self._desfase: timedelta | None = timedelta(seconds=random.uniform(0, self._intervalo.total_seconds()))

    async def _async_update_data(self) -> dict[str, Any]:
        # Home Assistant programa la siguiente consulta con update_interval al terminar esta.
        if self._desfase is not None:
            self.update_interval = self._intervalo + self._desfase
            self._desfase = None
        else:
            self.update_interval = self._intervalo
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
        if self.data is not None:
            self._lanzar_eventos(self.data, datos)
        return datos

    def _lanzar_eventos(self, antes: dict[str, Any], ahora: dict[str, Any]) -> None:
        """Compara dos respuestas de /hoy. En la primera carga no hay nada con qué comparar y no se lanza nada.

        Los eventos salen después de guardar los datos nuevos: quien los escuche ya ve los sensores al día.
        """
        eventos: list[tuple[str, dict[str, Any]]] = []
        nombres = {h["id"]: h["nombre"] for h in ahora.get("hijos", [])}
        mismo_dia = antes.get("dia") == ahora.get("dia")
        marcadas_antes = {
            (h["id"], t["asignacion_id"]) for h in antes.get("hijos", []) for t in h.get("tareas", []) if t.get("completado")
        }
        for hijo in ahora.get("hijos", []):
            for tarea in hijo.get("tareas", []):
                completado = tarea.get("completado")
                if completado and (not mismo_dia or (hijo["id"], tarea["asignacion_id"]) not in marcadas_antes):
                    eventos.append((
                        EVENTO_TAREA_MARCADA,
                        {
                            "familia_id": self.familia_id,
                            "hijo_id": hijo["id"],
                            "hijo": hijo["nombre"],
                            "asignacion_id": tarea["asignacion_id"],
                            "tarea": tarea["nombre"],
                            "valor": tarea.get("valor"),
                            "estado": completado.get("estado"),
                        },
                    ))
        pendientes_antes = {p["id"] for p in antes.get("por_verificar", [])}
        for pendiente in ahora.get("por_verificar", []):
            if pendiente["id"] not in pendientes_antes:
                eventos.append((
                    EVENTO_VERIFICACION_PENDIENTE,
                    {
                        "familia_id": self.familia_id,
                        "completado_id": pendiente["id"],
                        "hijo_id": pendiente["hijo_id"],
                        "hijo": nombres.get(pendiente["hijo_id"], ""),
                        "tarea": pendiente["tarea_nombre"],
                        "dia": pendiente["dia"],
                        "valor": pendiente.get("valor"),
                    },
                ))
        for evento, datos in eventos:
            # call_soon: corre después de que el coordinador guarde los datos y avise a las entidades.
            self.hass.loop.call_soon(self.hass.bus.async_fire, evento, datos)

    def hijo(self, hijo_id: str) -> dict[str, Any] | None:
        """Los datos de hoy de un hijo, o None si ya no está."""
        return next((h for h in (self.data or {}).get("hijos", []) if h["id"] == hijo_id), None)

    async def refrescar_ya(self) -> None:
        """Tras marcar: pide /hoy ya, sin el antirrebote de async_request_refresh (10 s), para que
        las entidades estén al día cuando responde el servicio y la tarjeta no vuelva a ofrecer «Hecho»."""
        await self.async_refresh()
