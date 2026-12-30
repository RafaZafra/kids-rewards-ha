"""Sensores de cada hijo: saldos, tareas de hoy y rachas (05-wireframes.md, entidades)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import slugify

from .const import DOMAIN
from .coordinator import CoordinadorHoy, KidsRewardsConfigEntry
from .entidad import EntidadHijo, anadir_al_aparecer


async def async_setup_entry(hass: HomeAssistant, entrada: KidsRewardsConfigEntry, anadir: AddConfigEntryEntitiesCallback) -> None:
    coordinador = entrada.runtime_data

    def crear(hijo: dict[str, Any]) -> dict[str, Entity]:
        entidades: dict[str, Entity] = {f"{hijo['id']}_tareas": SensorTareasHoy(coordinador, hijo)}
        for saldo in hijo.get("saldos", []):
            entidades[f"{hijo['id']}_saldo_{saldo['metrica_id']}"] = SensorSaldo(coordinador, hijo, saldo)
        for racha in hijo.get("rachas", []):
            entidades[f"{hijo['id']}_racha_{racha['regla_id']}"] = SensorRacha(coordinador, hijo, racha)
        return entidades

    anadir([SensorPorVerificar(coordinador, entrada.title)])
    entrada.async_on_unload(anadir_al_aparecer(coordinador, anadir, crear))


class SensorPorVerificar(CoordinatorEntity[CoordinadorHoy], SensorEntity):
    """sensor.<familia>_por_verificar: completados pendientes de verificar, de cualquier día, para avisar a los padres.

    Con sus atributos, una automatización avisa a los padres o les manda el resumen del día.
    """

    _attr_has_entity_name = True
    _attr_translation_key = "por_verificar"
    _attr_icon = "mdi:account-clock"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinador: CoordinadorHoy, familia: str) -> None:
        super().__init__(coordinador)
        self._attr_unique_id = f"{coordinador.familia_id}_por_verificar"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinador.familia_id)}, name=familia, manufacturer="Kids Rewards", model="Familia"
        )
        self.entity_id = f"sensor.{slugify(familia)}_por_verificar"

    @property
    def native_value(self) -> int:
        return len((self.coordinator.data or {}).get("por_verificar", []))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        datos = self.coordinator.data or {}
        hijos = datos.get("hijos", [])
        nombres = {h["id"]: h["nombre"] for h in hijos}
        tareas = [t for h in hijos for t in h.get("tareas", [])]
        return {
            "dia": datos.get("dia"),
            "hechas_hoy": sum(1 for t in tareas if t.get("completado")),
            "total_hoy": len(tareas),
            "pendientes": [
                {
                    "completado_id": p["id"],
                    "hijo_id": p["hijo_id"],
                    "hijo": nombres.get(p["hijo_id"], ""),
                    "tarea": p["tarea_nombre"],
                    "dia": p["dia"],
                    "valor": p.get("valor"),
                    "fecha_marcado": p.get("fecha_marcado"),
                }
                for p in datos.get("por_verificar", [])
            ],
        }


class SensorSaldo(EntidadHijo, SensorEntity):
    """sensor.<hijo>_<contador>: el saldo de una métrica. Los puntos llevan el nombre que los padres les dan para el hijo."""

    _attr_state_class = SensorStateClass.TOTAL

    def __init__(self, coordinador: CoordinadorHoy, hijo: dict[str, Any], saldo: dict[str, Any]) -> None:
        super().__init__(coordinador, hijo, f"saldo_{saldo['metrica_id']}", saldo.get("nombre_visible") or saldo.get("nombre"))
        self.metrica_id: str = saldo["metrica_id"]
        self._attr_name = saldo.get("nombre_visible") or saldo.get("nombre")
        self._attr_native_unit_of_measurement = saldo.get("unidad")
        self._attr_icon = "mdi:star-circle" if saldo.get("clase") == "puntos" else "mdi:counter"

    @property
    def _saldo(self) -> dict[str, Any] | None:
        hijo = self.datos_hijo or {}
        return next((s for s in hijo.get("saldos", []) if s["metrica_id"] == self.metrica_id), None)

    @property
    def available(self) -> bool:
        return super().available and self._saldo is not None

    @property
    def native_value(self) -> int | None:
        saldo = self._saldo
        return None if saldo is None else saldo["saldo"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        saldo = self._saldo or {}
        return {
            "hijo_id": self.hijo_id,
            "metrica_id": self.metrica_id,
            "clase": saldo.get("clase"),
            "nombre": saldo.get("nombre_visible") or saldo.get("nombre"),
        }


class SensorTareasHoy(EntidadHijo, SensorEntity):
    """sensor.<hijo>_tareas_hoy: hechas de las que tocan, con la lista en los atributos."""

    _attr_translation_key = "tareas_hoy"
    _attr_icon = "mdi:clipboard-check-outline"

    def __init__(self, coordinador: CoordinadorHoy, hijo: dict[str, Any]) -> None:
        super().__init__(coordinador, hijo, "tareas_hoy", "tareas_hoy")

    @property
    def native_value(self) -> int | None:
        hijo = self.datos_hijo
        if hijo is None:
            return None
        return sum(1 for t in hijo.get("tareas", []) if t.get("completado"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        hijo = self.datos_hijo or {}
        tareas = hijo.get("tareas", [])
        hijos = (self.coordinator.data or {}).get("hijos", [])
        return {
            "hijo_id": self.hijo_id,
            "nombre": hijo.get("nombre"),
            "orden": next((i for i, h in enumerate(hijos) if h["id"] == self.hijo_id), 0),
            "dia": (self.coordinator.data or {}).get("dia"),
            "total": len(tareas),
            "pin_activo": hijo.get("pin_activo", False),
            "avatar": hijo.get("avatar"),
            "estilo_visual": hijo.get("estilo_visual"),
            "tareas": [
                {
                    "asignacion_id": t["asignacion_id"],
                    "nombre": t["nombre"],
                    "pictograma": t.get("pictograma"),
                    "valor": t.get("valor"),
                    "es_obligatoria": bool(t.get("es_obligatoria", True)),
                    "estado": (t.get("completado") or {}).get("estado"),
                    "se_puede_deshacer": bool((t.get("completado") or {}).get("se_puede_deshacer")),
                }
                for t in tareas
            ],
        }


class SensorRacha(EntidadHijo, SensorEntity):
    """sensor.<hijo>_racha_<regla>: longitud de la racha (o días seguidos sin hacer, en una penalización)."""

    _attr_icon = "mdi:fire"

    def __init__(self, coordinador: CoordinadorHoy, hijo: dict[str, Any], racha: dict[str, Any]) -> None:
        super().__init__(coordinador, hijo, f"racha_{racha['regla_id']}", f"racha_{racha['nombre']}")
        self.regla_id: str = racha["regla_id"]
        self._attr_translation_key = "racha" if racha.get("tipo") == "racha" else "penalizacion"
        self._attr_translation_placeholders = {"regla": racha["nombre"]}

    @property
    def _racha(self) -> dict[str, Any] | None:
        hijo = self.datos_hijo or {}
        return next((r for r in hijo.get("rachas", []) if r["regla_id"] == self.regla_id), None)

    @property
    def available(self) -> bool:
        return super().available and self._racha is not None

    @property
    def native_value(self) -> int | None:
        racha = self._racha
        return None if racha is None else racha["longitud"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        racha = self._racha or {}
        return {
            "hijo_id": self.hijo_id,
            **{k: racha.get(k) for k in ("regla_id", "nombre", "tipo", "periodicidad", "umbral", "veces", "dia_ultimo_contado")},
        }
