"""Configuración: URL del servidor y token de Home Assistant (RF-HAS-01)."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_TOKEN, CONF_URL
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import ApiKidsRewards, ErrorApi, ErrorAutenticacion, ErrorConexion
from .const import CONF_FAMILIA_ID, CONF_INTERVALO, DOMAIN, INTERVALO_MAXIMO, INTERVALO_MINIMO, INTERVALO_POR_DEFECTO, SERVIDOR_POR_DEFECTO


class FlujoKidsRewards(ConfigFlow, domain=DOMAIN):
    """Con la URL y el token, la API dice de qué familia es (GET /token). Una entrada por familia."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errores: dict[str, str] = {}
        if user_input is not None:
            familia, errores = await self._comprobar(user_input[CONF_URL], user_input[CONF_TOKEN])
            if familia is not None:
                await self.async_set_unique_id(familia["id"])
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=familia["nombre"],
                    data={CONF_URL: user_input[CONF_URL].rstrip("/"), CONF_TOKEN: user_input[CONF_TOKEN], CONF_FAMILIA_ID: familia["id"]},
                )
        url = (user_input or {}).get(CONF_URL, SERVIDOR_POR_DEFECTO)
        esquema = vol.Schema({vol.Required(CONF_URL, default=url): str, vol.Required(CONF_TOKEN): str})
        return self.async_show_form(step_id="user", data_schema=esquema, errors=errores)

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """El token caducó o se revocó: se pide otro de la misma familia."""
        entrada = self._get_reauth_entry()
        errores: dict[str, str] = {}
        if user_input is not None:
            familia, errores = await self._comprobar(entrada.data[CONF_URL], user_input[CONF_TOKEN])
            if familia is not None:
                if familia["id"] != entrada.unique_id:
                    return self.async_abort(reason="otra_familia")
                return self.async_update_reload_and_abort(entrada, data_updates={CONF_TOKEN: user_input[CONF_TOKEN]})
        return self.async_show_form(step_id="reauth_confirm", data_schema=vol.Schema({vol.Required(CONF_TOKEN): str}), errors=errores)

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Cambiar de servidor (por ejemplo, de uno de casa al de producción) sin perder las entidades.

        El token es opcional: si se deja vacío, se prueba el de ahora en el servidor nuevo. Tiene que
        ser de la misma familia que la entrada.
        """
        entrada = self._get_reconfigure_entry()
        errores: dict[str, str] = {}
        if user_input is not None:
            url = user_input[CONF_URL].rstrip("/")
            token = user_input.get(CONF_TOKEN) or entrada.data[CONF_TOKEN]
            familia, errores = await self._comprobar(url, token)
            if familia is not None:
                if familia["id"] != entrada.unique_id:
                    return self.async_abort(reason="otra_familia")
                return self.async_update_reload_and_abort(entrada, data_updates={CONF_URL: url, CONF_TOKEN: token})
        esquema = vol.Schema(
            {vol.Required(CONF_URL, default=(user_input or {}).get(CONF_URL, entrada.data[CONF_URL])): str, vol.Optional(CONF_TOKEN): str}
        )
        return self.async_show_form(step_id="reconfigure", data_schema=esquema, errors=errores)

    async def _comprobar(self, url: str, token: str) -> tuple[dict[str, Any] | None, dict[str, str]]:
        api = ApiKidsRewards(async_get_clientsession(self.hass), url, token, self.hass.config.language[:2])
        try:
            datos = await api.token()
        except ErrorAutenticacion:
            return None, {"base": "token_invalido"}
        except ErrorConexion:
            return None, {"base": "sin_conexion"}
        except ErrorApi:
            return None, {"base": "desconocido"}
        if datos.get("tipo") != "home_assistant":
            return None, {"base": "token_invalido"}
        return datos["familia"], {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OpcionesKidsRewards:
        return OpcionesKidsRewards()


class OpcionesKidsRewards(OptionsFlow):
    """Cada cuántos segundos se consulta la API."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        # Las guardadas con el mínimo de antes (10) salen ya con el de ahora.
        actual = max(INTERVALO_MINIMO, int(self.config_entry.options.get(CONF_INTERVALO, INTERVALO_POR_DEFECTO)))
        esquema = vol.Schema(
            {vol.Required(CONF_INTERVALO, default=actual): vol.All(vol.Coerce(int), vol.Range(min=INTERVALO_MINIMO, max=INTERVALO_MAXIMO))}
        )
        return self.async_show_form(step_id="init", data_schema=esquema)
