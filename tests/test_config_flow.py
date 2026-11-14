"""Flujo de configuración (RF-HAS-01)."""

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType

from custom_components.kids_rewards.const import DOMAIN

from .conftest import FAMILIA, TOKEN, URL


async def iniciar(hass: HomeAssistant, token: str = "kr_ha_secreto"):
    flujo = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    return await hass.config_entries.flow.async_configure(flujo["flow_id"], {"url": URL + "/", "token": token})


async def test_crea_la_entrada_con_la_familia_del_token(hass: HomeAssistant, aioclient_mock) -> None:
    aioclient_mock.get(f"{URL}/api/v1/token", json=TOKEN)
    aioclient_mock.get(f"{URL}/api/v1/familias/{FAMILIA}/hoy", json={"dia": "2026-11-14", "hijos": []})

    resultado = await iniciar(hass)

    assert resultado["type"] is FlowResultType.CREATE_ENTRY
    assert resultado["title"] == "Ejemplo"
    assert resultado["data"] == {"url": URL, "token": "kr_ha_secreto", "familia_id": FAMILIA}
    assert aioclient_mock.mock_calls[0][3]["Authorization"] == "Bearer kr_ha_secreto"


async def test_token_invalido(hass: HomeAssistant, aioclient_mock) -> None:
    aioclient_mock.get(f"{URL}/api/v1/token", status=401, json={"codigo": "no_autenticado", "detail": "Token caducado"})

    resultado = await iniciar(hass)

    assert resultado["type"] is FlowResultType.FORM
    assert resultado["errors"] == {"base": "token_invalido"}


async def test_un_token_que_no_es_de_home_assistant_no_vale(hass: HomeAssistant, aioclient_mock) -> None:
    aioclient_mock.get(f"{URL}/api/v1/token", json={**TOKEN, "tipo": "compartido"})

    resultado = await iniciar(hass)

    assert resultado["errors"] == {"base": "token_invalido"}


async def test_una_familia_solo_se_configura_una_vez(hass: HomeAssistant, aioclient_mock, entrada) -> None:
    entrada.add_to_hass(hass)
    aioclient_mock.get(f"{URL}/api/v1/token", json=TOKEN)

    resultado = await iniciar(hass)

    assert resultado["type"] is FlowResultType.ABORT
    assert resultado["reason"] == "already_configured"
