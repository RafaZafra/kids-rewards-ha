"""Datos de ejemplo de la API y fixtures comunes."""

from __future__ import annotations

import copy
from typing import Any

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.kids_rewards.const import CONF_FAMILIA_ID, DOMAIN

URL = "http://kids-rewards.test"
FAMILIA = "01JC8Z1N7QK3R5T8W2X4Y6A9BD"
LUCIA = "01JC8Z2K9M4P7R0T3V6X8Z1B4D"
CAMA = "01JC8Z4M2P6R9T1V3X5Z7B0D2F"
PUNTOS = "01JC8Z1P4R7T0V3X6Z9B2D5F8H"
REGLA = "01JC8Z5Q1S3U5W7Y9A1C3E5G7J"

TOKEN = {
    "id": "01JC8Z9T0K",
    "tipo": "home_assistant",
    "nombre": "Home Assistant",
    "ultimos4": "abcd",
    "familia": {"id": FAMILIA, "nombre": "Ejemplo", "zona_horaria": "Europe/Madrid", "idioma": "es", "moneda": "EUR"},
}

HOY: dict[str, Any] = {
    "dia": "2026-11-14",
    "hijos": [
        {
            "id": LUCIA,
            "nombre": "Lucía",
            "avatar": "zorro",
            "estilo_visual": "huerto",
            "pin_activo": False,
            "tareas": [
                {"asignacion_id": CAMA, "tarea_id": "t1", "nombre": "Hacer la cama", "pictograma": "cama", "valor": 1,
                 "metrica_id": PUNTOS, "requiere_verificacion": False, "es_obligatoria": True, "completado": None},
                {"asignacion_id": "a2", "tarea_id": "t2", "nombre": "Baño", "pictograma": None, "valor": 1,
                 "metrica_id": PUNTOS, "requiere_verificacion": False, "es_obligatoria": False,
                 "completado": {"id": "c2", "estado": "aprobado", "se_puede_deshacer": True}},
            ],
            "saldos": [{"hijo_id": LUCIA, "metrica_id": PUNTOS, "clase": "puntos", "nombre_visible": "Estrellas", "saldo": 128}],
            "rachas": [{"hijo_id": LUCIA, "regla_id": REGLA, "nombre": "Cama", "tipo": "racha", "periodicidad": "diaria",
                        "umbral": 7, "longitud": 6, "veces": 1, "dia_ultimo_contado": "2026-11-13"}],
        }
    ],    "por_verificar": [
        {"id": "c9", "hijo_id": LUCIA, "tarea_nombre": "Poner la mesa", "dia": "2026-11-13", "valor": 2,
         "fecha_marcado": "2026-11-13T19:02:11.000Z"}
    ],
}


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Carga custom_components/ en todas las pruebas."""
    return


@pytest.fixture
def hoy() -> dict[str, Any]:
    return copy.deepcopy(HOY)


@pytest.fixture
def entrada() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Ejemplo",
        unique_id=FAMILIA,
        data={"url": URL, "token": "kr_ha_secreto", CONF_FAMILIA_ID: FAMILIA},
    )
