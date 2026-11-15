"""Constantes de la integración Kids Rewards."""

from datetime import timedelta

DOMAIN = "kids_rewards"

CONF_FAMILIA_ID = "familia_id"
CONF_INTERVALO = "intervalo"

# Consulta periódica de /hoy (DD-15). Con ETag, las respuestas sin cambios son un 304 sin cuerpo.
INTERVALO_POR_DEFECTO = 10
INTERVALO_MINIMO = 10
INTERVALO_MAXIMO = 600

SERVICIO_MARCAR = "marcar_tarea"
SERVICIO_DESMARCAR = "desmarcar_tarea"

# Eventos para automatizaciones (avisos a los padres, sonidos en el panel…).
EVENTO_TAREA_MARCADA = "kids_rewards_tarea_marcada"
EVENTO_VERIFICACION_PENDIENTE = "kids_rewards_verificacion_pendiente"


def intervalo(segundos: int) -> timedelta:
    """Intervalo de consulta dentro de los límites."""
    return timedelta(seconds=max(INTERVALO_MINIMO, min(INTERVALO_MAXIMO, segundos)))
