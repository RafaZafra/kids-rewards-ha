"""todo.<hijo>: las tareas de hoy como lista, compatible con la tarjeta de tareas estándar."""

from __future__ import annotations

from typing import Any

from homeassistant.components.todo import TodoItem, TodoItemStatus, TodoListEntity, TodoListEntityFeature
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .coordinator import CoordinadorHoy, KidsRewardsConfigEntry
from .entidad import EntidadHijo, anadir_al_aparecer
from .servicios import desmarcar, marcar


async def async_setup_entry(hass: HomeAssistant, entrada: KidsRewardsConfigEntry, anadir: AddConfigEntryEntitiesCallback) -> None:
    coordinador = entrada.runtime_data

    def crear(hijo: dict[str, Any]) -> dict[str, Entity]:
        return {f"{hijo['id']}_todo": ListaTareasHoy(coordinador, hijo)}

    entrada.async_on_unload(anadir_al_aparecer(coordinador, anadir, crear))


class ListaTareasHoy(EntidadHijo, TodoListEntity):
    """Marcar un elemento marca la tarea. Desmarcar no se puede desde Home Assistant: lo corrige un padre desde la app."""

    _attr_name = None
    _attr_supported_features = TodoListEntityFeature.UPDATE_TODO_ITEM

    def __init__(self, coordinador: CoordinadorHoy, hijo: dict[str, Any]) -> None:
        super().__init__(coordinador, hijo, "todo")

    @property
    def todo_items(self) -> list[TodoItem] | None:
        hijo = self.datos_hijo
        if hijo is None:
            return None
        return [
            TodoItem(
                uid=t["asignacion_id"],
                summary=t["nombre"],
                status=TodoItemStatus.COMPLETED if t.get("completado") else TodoItemStatus.NEEDS_ACTION,
                description=self._descripcion(t),
            )
            for t in hijo.get("tareas", [])
        ]

    async def async_update_todo_item(self, item: TodoItem) -> None:
        hijo = self.datos_hijo or {}
        tarea = next((t for t in hijo.get("tareas", []) if t["asignacion_id"] == item.uid), None)
        if tarea is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="tarea_desconocida")
        hecha = bool(tarea.get("completado"))
        if item.status == TodoItemStatus.COMPLETED and not hecha:
            if hijo.get("pin_activo"):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="pin_en_tarjeta")
            await marcar(self.hass, {"hijo_id": self.hijo_id, "asignacion_id": item.uid})
        elif item.status == TodoItemStatus.NEEDS_ACTION and hecha:
            if hijo.get("pin_activo"):
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="pin_en_tarjeta")
            await desmarcar(self.hass, {"hijo_id": self.hijo_id, "asignacion_id": item.uid})

    @staticmethod
    def _descripcion(tarea: dict[str, Any]) -> str | None:
        estado = (tarea.get("completado") or {}).get("estado")
        return "⏳" if estado == "pendiente" else None
