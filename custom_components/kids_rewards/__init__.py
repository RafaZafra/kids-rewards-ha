"""Integración Kids Rewards: tareas, saldos y rachas de la familia como entidades de Home Assistant."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.const import CONF_TOKEN, CONF_URL, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import ApiKidsRewards
from .const import DOMAIN
from .coordinator import CoordinadorHoy, KidsRewardsConfigEntry
from .servicios import registrar_servicios

PLATAFORMAS = [Platform.SENSOR, Platform.TODO]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


URL_TARJETAS = "/kids_rewards/kids-rewards-cards.js"
FICHERO_TARJETAS = Path(__file__).parent / "www" / "kids-rewards-cards.js"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Los servicios y las tarjetas son de la integración, no de cada entrada."""
    registrar_servicios(hass)
    await _servir_tarjetas(hass)
    return True


async def _servir_tarjetas(hass: HomeAssistant) -> None:
    """Sirve el JavaScript de las tarjetas y lo carga en el frontend: se instalan con la integración (06-planificacion.md §4)."""
    if hass.http is None or not FICHERO_TARJETAS.is_file():
        return
    huella = await hass.async_add_executor_job(lambda: hashlib.sha256(FICHERO_TARJETAS.read_bytes()).hexdigest()[:12])
    # Sin caché larga: el navegador pregunta si ha cambiado (304 si no), así que una versión nueva de las
    # tarjetas copiada en su sitio se ve recargando el navegador, sin reiniciar Home Assistant.
    await hass.http.async_register_static_paths([StaticPathConfig(URL_TARJETAS, str(FICHERO_TARJETAS), False)])
    if "frontend" in hass.config.components:
        from homeassistant.components.frontend import add_extra_js_url

        # La huella cambia con cada versión del fichero (al arrancar), así que el navegador no usa una copia vieja.
        add_extra_js_url(hass, f"{URL_TARJETAS}?v={huella}")


async def async_setup_entry(hass: HomeAssistant, entrada: KidsRewardsConfigEntry) -> bool:
    api = ApiKidsRewards(
        async_get_clientsession(hass), entrada.data[CONF_URL], entrada.data[CONF_TOKEN], hass.config.language[:2]
    )
    coordinador = CoordinadorHoy(hass, entrada, api)
    await coordinador.async_config_entry_first_refresh()
    entrada.runtime_data = coordinador
    entrada.async_on_unload(entrada.add_update_listener(_recargar))
    await hass.config_entries.async_forward_entry_setups(entrada, PLATAFORMAS)
    return True


async def async_unload_entry(hass: HomeAssistant, entrada: KidsRewardsConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entrada, PLATAFORMAS)


async def _recargar(hass: HomeAssistant, entrada: KidsRewardsConfigEntry) -> None:
    await hass.config_entries.async_reload(entrada.entry_id)


__all__ = ["DOMAIN"]
