# Kids Rewards para Home Assistant

🇬🇧 [Read in English](README.md)

Integración de [Kids Rewards](https://kids.zafrapolo.es) para Home Assistant: las tareas de hoy, los saldos y las rachas de cada hijo como entidades, y un servicio para marcar tareas desde un panel familiar.

> En beta. Se instala desde el Marketplace de Home Assistant (antes, HACS) como repositorio personalizado; todavía no sale en su buscador.

## Qué crea

Por cada hijo, un dispositivo con:

| Entidad | Estado |
|---|---|
| `sensor.<hijo>_<métrica>` | Saldo de cada métrica (los puntos, con el nombre que ve el hijo) |
| `sensor.<hijo>_tareas_hoy` | Tareas hechas hoy; la lista completa va en los atributos |
| `sensor.<hijo>_racha_<regla>` | Longitud de cada racha |
| `todo.<hijo>` | Las tareas de hoy, para la tarjeta de tareas estándar. Marcar un elemento marca la tarea |

Y, para toda la familia, `sensor.<familia>_por_verificar`: cuántas tareas esperan la verificación de un padre, de cualquier día. Los atributos llevan la lista (`pendientes`, con el hijo, la tarea y el día) y las tareas hechas hoy (`hechas_hoy` de `total_hoy`).

Los servicios `kids_rewards.marcar_tarea` y `kids_rewards.desmarcar_tarea`. Desmarcar deshace un marcado de hoy mientras ningún padre lo haya verificado (en los atributos de cada tarea, `se_puede_deshacer`); lo demás lo desmarca un padre desde la app. `marcar_tarea` (`hijo_id`, `asignacion_id` y, si el hijo tiene PIN, `pin` o `pin_recordado`). Devuelve el estado del completado y, con `recordar_pin`, la credencial para no volver a pedir el PIN en ese panel.

### Eventos

Para automatizaciones: cuando la integración ve algo nuevo entre dos consultas a la API, lanza

- `kids_rewards_tarea_marcada`: un hijo ha marcado una tarea de hoy (`hijo_id`, `hijo`, `asignacion_id`, `tarea`, `valor` y `estado`: `aprobado` o `pendiente`).
- `kids_rewards_verificacion_pendiente`: hay una tarea nueva por verificar (`completado_id`, `hijo_id`, `hijo`, `tarea`, `dia` y `valor`).

Al arrancar no se lanza nada: no hay con qué comparar. Cuando llega el evento, los sensores ya están al día.

## Avisos a los padres

El blueprint [`avisos_padres.yaml`](blueprints/automation/kids_rewards/avisos_padres.yaml) avisa en el móvil (app de Home Assistant) de lo que hay por verificar. Se elige a quién avisar:

- **Personas**: se avisa a los móviles con la app que cada persona tenga como rastreador (Ajustes → Personas), mirados en cada aviso. Al cambiar de móvil, basta con poner el nuevo en la persona; la automatización no se toca.
- **Móviles sueltos**: además de los de las personas, o en su lugar.

Si varios padres quieren los mismos ajustes, caben en una sola automatización; si no, se crea una por padre. El aviso sale por la entidad `notify` de cada móvil, o por el servicio `notify.mobile_app_<móvil>` si el Home Assistant es antiguo y no la tiene. Los ajustes:

- **Cuándo avisar**: al momento, con cada tarea por verificar, o un resumen del día a una hora (20:00 por defecto).
- **Recordatorios**: mientras quede algo, cada 6 horas (o las que se elijan; 0 los desactiva), contando desde el fin del silencio.
- **Horas de silencio**: de 22:00 a 08:00 por defecto no llega nada. El primer recordatorio de la mañana agrupa lo que se marcó de noche.

Para importarlo: Ajustes → Automatizaciones → Blueprints → Importar, con la URL del archivo en GitHub, o copiándolo en `config/blueprints/automation/kids_rewards/`.

## Tarjetas

La integración trae sus tarjetas y las carga sola en el frontend; no hay que añadir recursos. Las tarjetas siguen el idioma del usuario de Home Assistant (español o inglés).

**Panel familiar** (`custom:kids-rewards-panel-card`): una columna por hijo con sus tareas de hoy, sus saldos y su racha. Pulsar «Hecho» marca la tarea; si el hijo tiene PIN, se pide con un teclado que puede recordarlo en ese panel. Pulsar la ✓ de una tarea que nadie ha verificado ofrece «Desmarcar» unos segundos. Con un solo hijo (`hijos: [Lucía]`) y sin `titulo`, la cabecera es la del hijo: sirve para poner un hijo por tarjeta.

```yaml
type: custom:kids-rewards-panel-card
titulo: Tareas de hoy        # opcional
hijos: [Lucía, Pablo]        # opcional: por defecto, todos
mostrar_saldos: true
mostrar_rachas: true
pictogramas: grande          # normal o grande
hechas_abajo: true           # las hechas, al final; false: todas en el orden de la familia
panel: Tablet de la cocina   # nombre con el que el panel recuerda el PIN
```

En el panel, las tareas obligatorias llevan 📌 tras el nombre; se quita con `marcar_obligatorias: false`.

**Un hijo** (`custom:kids-rewards-hijo-card`): versión compacta con saldos, racha y progreso de hoy.

```yaml
type: custom:kids-rewards-hijo-card
hijo: Lucía
mostrar_saldos: true      # por defecto
mostrar_rachas: true      # por defecto
progreso: obligatorias    # todas (por defecto) u obligatorias
tap_action:               # opcional: cualquier acción de Home Assistant
  action: navigate
  navigation_path: /tareas/lucia
```

Ocupa 6 columnas de la cuadrícula y se puede estrechar hasta 3; el nombre se ajusta al ancho y, si es muy estrecha, el avatar pasa encima. Con `progreso: obligatorias`, la barra cuenta las tareas obligatorias y solo las opcionales que ya ha hecho: con dos obligatorias y una hecha, 1 de 2; si además hace una opcional, 2 de 3. Así, quien tiene tareas ocasionales puede llegar al final.

Los colores siguen el tema de Home Assistant; el de acción, el de pendiente y el fondo de las tareas se cambian con `--kr-color-accion`, `--kr-color-pendiente` y `--kr-color-fondo-tarea`. El avatar de cada hijo es un emoji o un nombre del catálogo (`zorro`, `panda`, `leon`, `tigre`, `oso`, `conejo`…, en español o en inglés); si no se reconoce, se muestra la inicial.

## Instalación

Desde el Marketplace (antes, HACS):

1. Marketplace → ⋮ → Repositorios personalizados: añade `https://github.com/RafaZafra/kids-rewards-ha` con el tipo «Integración».
2. Busca «Kids Rewards» en el Marketplace, descárgala y reinicia Home Assistant.

El icono de la integración sale a partir de Home Assistant 2026.3 (carpeta `brand/`).

A mano: copia `custom_components/kids_rewards` en la carpeta `config/custom_components` de Home Assistant y reinicia.

Después:

1. En la app de Kids Rewards, crea un token de Home Assistant: Más › Dispositivos y sesiones › Nuevo token, tipo «Home Assistant».
2. En Home Assistant: Ajustes → Dispositivos y servicios → Añadir integración → Kids Rewards, con la URL del servidor (sale escrita la de Kids Rewards, `https://kids.zafrapolo.es`) y el token.

Para cambiar de servidor sin perder las entidades ni las automatizaciones: en la integración, ⋮ → Reconfigurar, con la URL nueva. El token se puede dejar vacío si sirve el mismo; si no, uno de la misma familia.

Para actualizar: el Marketplace avisa de cada versión nueva (sus releases en GitHub); a mano, se copia otra vez la carpeta. Si solo cambian las tarjetas (`www/`), basta con recargar el navegador del panel; si cambia el código en Python, hay que reiniciar Home Assistant, que no recarga el código de una integración en marcha.

La integración consulta la API cada 15 segundos (se cambia en las opciones, entre 15 y 600), cada casa en un momento distinto: tras la primera consulta espera un rato al azar, para que no consulten todas a la vez. Cuando nada ha cambiado, el servidor responde sin cuerpo, pero la consulta cuenta en el cupo de peticiones de la familia. Al marcar o desmarcar una tarea desde Home Assistant, la integración vuelve a consultar en el momento.

## Desarrollo

```bash
# Integración (Python 3.13)
python3 -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/ruff check . && .venv/bin/pytest -q

# Tarjetas (Node 22, TypeScript y Lit): el resultado va a custom_components/kids_rewards/www
cd tarjetas && npm ci && npm run tipos && npm test && npm run build
```

## Licencia

MIT; ver [LICENSE](LICENSE).
