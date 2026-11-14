# Kids Rewards para Home Assistant

Integración de [Kids Rewards](https://github.com/RafaZafra/kids-rewards) para Home Assistant: las tareas de hoy, los saldos y las rachas de cada hijo como entidades, y un servicio para marcar tareas desde un panel familiar.

> En desarrollo (hito H2). Todavía no se distribuye por HACS.

## Qué crea

Por cada hijo, un dispositivo con:

| Entidad | Estado |
|---|---|
| `sensor.<hijo>_<contador>` | Saldo de cada métrica (los puntos, con el nombre que ve el hijo) |
| `sensor.<hijo>_tareas_hoy` | Tareas hechas hoy; la lista completa va en los atributos |
| `sensor.<hijo>_racha_<regla>` | Longitud de cada racha |
| `todo.<hijo>` | Las tareas de hoy, para la tarjeta de tareas estándar. Marcar un elemento marca la tarea |

Y el servicio `kids_rewards.marcar_tarea` (`hijo_id`, `asignacion_id` y, si el hijo tiene PIN, `pin` o `pin_recordado`). Devuelve el estado del completado y, con `recordar_pin`, la credencial para no volver a pedir el PIN en ese panel.

## Instalación manual

1. Copia `custom_components/kids_rewards` en la carpeta `config/custom_components` de Home Assistant y reinicia.
2. En la app de Kids Rewards, crea un token de Home Assistant (Configuración → Tokens).
3. En Home Assistant: Ajustes → Dispositivos y servicios → Añadir integración → Kids Rewards, con la URL del servidor y el token.

La integración consulta la API cada 30 segundos (se cambia en las opciones). Cuando nada ha cambiado, el servidor responde sin cuerpo.

## Desarrollo

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/ruff check . && .venv/bin/pytest -q
```
