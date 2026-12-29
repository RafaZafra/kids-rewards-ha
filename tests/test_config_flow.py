"""Flujo de configuración (RF-HAS-01)."""

from datetime import timedelta

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.kids_rewards.const import DOMAIN, INTERVALO_POR_DEFECTO, SERVIDOR_POR_DEFECTO, intervalo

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


def test_el_intervalo_es_de_30_segundos_como_minimo() -> None:
    """Cada consulta cuenta en el cupo de peticiones de la familia (D102)."""
    assert INTERVALO_POR_DEFECTO == 30
    assert intervalo(10) == timedelta(seconds=30)
    assert intervalo(45) == timedelta(seconds=45)
    assert intervalo(9999) == timedelta(seconds=600)


async def test_las_opciones_guardadas_con_menos_salen_con_el_minimo(hass: HomeAssistant, aioclient_mock) -> None:
    entrada = MockConfigEntry(
        domain=DOMAIN,
        title="Ejemplo",
        unique_id=FAMILIA,
        data={"url": URL, "token": "kr_ha_secreto", "familia_id": FAMILIA},
        options={"intervalo": 10},
    )
    entrada.add_to_hass(hass)

    formulario = await hass.config_entries.options.async_init(entrada.entry_id)
    clave = next(iter(formulario["data_schema"].schema))

    assert clave.default() == 30


def test_al_anadirla_sale_el_servidor_de_produccion() -> None:
    assert SERVIDOR_POR_DEFECTO == "https://kids.zafrapolo.es"


async def reconfigurar(hass: HomeAssistant, entrada: MockConfigEntry, datos: dict):
    flujo = await entrada.start_reconfigure_flow(hass)
    assert flujo["type"] is FlowResultType.FORM
    assert flujo["step_id"] == "reconfigure"
    return await hass.config_entries.flow.async_configure(flujo["flow_id"], datos)


async def test_reconfigurar_cambia_de_servidor_con_el_mismo_token(hass: HomeAssistant, aioclient_mock, entrada) -> None:
    nuevo = "https://kids.ejemplo.test"
    entrada.add_to_hass(hass)
    aioclient_mock.get(f"{nuevo}/api/v1/token", json=TOKEN)
    aioclient_mock.get(f"{nuevo}/api/v1/familias/{FAMILIA}/hoy", json={"dia": "2026-12-30", "hijos": []})

    resultado = await reconfigurar(hass, entrada, {"url": nuevo + "/"})

    assert resultado["type"] is FlowResultType.ABORT
    assert resultado["reason"] == "reconfigure_successful"
    assert entrada.data == {"url": nuevo, "token": "kr_ha_secreto", "familia_id": FAMILIA}
    assert aioclient_mock.mock_calls[0][3]["Authorization"] == "Bearer kr_ha_secreto"


async def test_reconfigurar_no_acepta_otra_familia(hass: HomeAssistant, aioclient_mock, entrada) -> None:
    nuevo = "https://kids.ejemplo.test"
    entrada.add_to_hass(hass)
    aioclient_mock.get(f"{nuevo}/api/v1/token", json={**TOKEN, "familia": {**TOKEN["familia"], "id": "01JC8Z1N7QK3R5T8W2X4Y6A9ZZ"}})

    resultado = await reconfigurar(hass, entrada, {"url": nuevo, "token": "kr_ha_otro"})

    assert resultado["type"] is FlowResultType.ABORT
    assert resultado["reason"] == "otra_familia"
    assert entrada.data["url"] == URL


async def test_reconfigurar_sin_conexion_deja_el_formulario(hass: HomeAssistant, aioclient_mock, entrada) -> None:
    nuevo = "https://kids.ejemplo.test"
    entrada.add_to_hass(hass)
    aioclient_mock.get(f"{nuevo}/api/v1/token", exc=TimeoutError)

    resultado = await reconfigurar(hass, entrada, {"url": nuevo})

    assert resultado["type"] is FlowResultType.FORM
    assert resultado["errors"] == {"base": "sin_conexion"}
    assert entrada.data["url"] == URL
