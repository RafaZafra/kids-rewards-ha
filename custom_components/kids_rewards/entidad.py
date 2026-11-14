"""Base de las entidades: un dispositivo por hijo, con los datos de /hoy."""

from __future__ import annotations

from collections.abc import Callable, Iterable
from typing import Any

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import slugify

from .const import DOMAIN
from .coordinator import CoordinadorHoy


class EntidadHijo(CoordinatorEntity[CoordinadorHoy]):
    """Entidad de un hijo. Deja de estar disponible si el hijo ya no aparece en /hoy."""

    _attr_has_entity_name = True

    def __init__(self, coordinador: CoordinadorHoy, hijo: dict[str, Any], clave: str, objeto: str | None = None) -> None:
        """objeto: final del entity_id, fijo en cualquier idioma (sensor.lucia_tareas_hoy); el nombre visible sí se traduce."""
        super().__init__(coordinador)
        self.hijo_id: str = hijo["id"]
        self._attr_unique_id = f"{coordinador.familia_id}_{hijo['id']}_{clave}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, hijo["id"])},
            name=hijo["nombre"],
            manufacturer="Kids Rewards",
            model="Hijo",
        )
        if objeto is not None:
            self.entity_id = f"{self._dominio}.{slugify(hijo['nombre'])}_{slugify(objeto)}"

    _dominio = "sensor"

    @property
    def datos_hijo(self) -> dict[str, Any] | None:
        return self.coordinator.hijo(self.hijo_id)

    @property
    def available(self) -> bool:
        return super().available and self.datos_hijo is not None


def anadir_al_aparecer(
    coordinador: CoordinadorHoy,
    anadir: Callable[[Iterable[Entity]], None],
    crear: Callable[[dict[str, Any]], dict[str, Entity]],
) -> Callable[[], None]:
    """Añade las entidades nuevas (un hijo, una métrica o una regla nuevos) cada vez que llegan datos."""
    conocidas: set[str] = set()

    @callback
    def revisar() -> None:
        nuevas = []
        for hijo in (coordinador.data or {}).get("hijos", []):
            for clave, entidad in crear(hijo).items():
                if clave not in conocidas:
                    conocidas.add(clave)
                    nuevas.append(entidad)
        if nuevas:
            anadir(nuevas)

    revisar()
    return coordinador.async_add_listener(revisar)
