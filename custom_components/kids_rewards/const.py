"""Constantes de la integración Kids Rewards."""

from datetime import timedelta

DOMAIN = "kids_rewards"

# El servidor que sale escrito al añadir la integración: el de producción de Kids Rewards.
# Quien tenga su propio servidor lo cambia ahí, o después con «Reconfigurar».
SERVIDOR_POR_DEFECTO = "https://kids.zafrapolo.es"

CONF_FAMILIA_ID = "familia_id"
CONF_INTERVALO = "intervalo"

# Consulta periódica de /hoy (no hay avisos en tiempo real). Con ETag, las respuestas sin cambios son un 304 sin cuerpo,
# pero cuentan en el cupo de peticiones por familia que tiene la API: 15 segundos como mínimo y por defecto (unas 5.800
# consultas al día). Una entrada guardada con menos se consulta cada 15 (intervalo()).
INTERVALO_POR_DEFECTO = 15
INTERVALO_MINIMO = 15
INTERVALO_MAXIMO = 600

SERVICIO_MARCAR = "marcar_tarea"
SERVICIO_DESMARCAR = "desmarcar_tarea"

# Eventos para automatizaciones (avisos a los padres, sonidos en el panel…).
EVENTO_TAREA_MARCADA = "kids_rewards_tarea_marcada"
EVENTO_VERIFICACION_PENDIENTE = "kids_rewards_verificacion_pendiente"


def intervalo(segundos: int) -> timedelta:
    """Intervalo de consulta dentro de los límites."""
    return timedelta(seconds=max(INTERVALO_MINIMO, min(INTERVALO_MAXIMO, segundos)))
