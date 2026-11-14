"""Constantes de la integración Kids Rewards."""

from datetime import timedelta

DOMAIN = "kids_rewards"

CONF_FAMILIA_ID = "familia_id"
CONF_INTERVALO = "intervalo"

# Consulta periódica de /hoy (DD-15). Con ETag, las respuestas sin cambios son un 304 sin cuerpo.
INTERVALO_POR_DEFECTO = 30
INTERVALO_MINIMO = 10
INTERVALO_MAXIMO = 600

SERVICIO_MARCAR = "marcar_tarea"


def intervalo(segundos: int) -> timedelta:
    """Intervalo de consulta dentro de los límites."""
    return timedelta(seconds=max(INTERVALO_MINIMO, min(INTERVALO_MAXIMO, segundos)))
