# Kids Rewards for Home Assistant

🇪🇸 [Leer en español](README.es.md)

[Kids Rewards](https://kids.zafrapolo.es) integration for Home Assistant: each child's chores for today, balances and streaks as entities, and a service to mark chores from a family dashboard.

> In beta. Install it from the Home Assistant Marketplace (formerly HACS) as a custom repository; it doesn't show up in the Marketplace search yet.

## What it creates

For each child, a device with:

| Entity | State |
|---|---|
| `sensor.<child>_<metric>` | Balance of each metric (points, with the name the child sees) |
| `sensor.<child>_chores_today` | Chores done today; the full list is in the attributes |
| `sensor.<child>_streak_<rule>` | Length of each streak |
| `todo.<child>` | Today's chores, for the standard to-do list card. Checking an item marks the chore |

And, for the whole family, `sensor.<family>_awaiting_review`: how many chores are waiting for a parent to review them, from any day. The attributes hold the list (`pendientes`, with the child, the chore and the day) and the chores done today (`hechas_hoy` out of `total_hoy`).

Entity IDs follow the language Home Assistant had when the entities were created (in Spanish: `tareas_hoy`, `racha_<regla>` and `por_verificar`).

The services `kids_rewards.marcar_tarea` (mark chore) and `kids_rewards.desmarcar_tarea` (unmark chore). Unmarking undoes a mark from today as long as no parent has reviewed it (in each chore's attributes, `se_puede_deshacer`); anything else is unmarked by a parent from the app. `marcar_tarea` takes `hijo_id`, `asignacion_id` and, if the child has a PIN, `pin` or `pin_recordado`. It returns the state of the completion and, with `recordar_pin`, the credential so that dashboard doesn't ask for the PIN again.

### Events

For automations: when the integration sees something new between two API updates, it fires

- `kids_rewards_tarea_marcada`: a child has marked one of today's chores (`hijo_id`, `hijo`, `asignacion_id`, `tarea`, `valor` and `estado`: `aprobado` or `pendiente`).
- `kids_rewards_verificacion_pendiente`: there is a new chore to review (`completado_id`, `hijo_id`, `hijo`, `tarea`, `dia` and `valor`).

Nothing is fired at startup: there is nothing to compare with. When the event arrives, the sensors are already up to date.

## Notifying parents

The blueprint [`avisos_padres.yaml`](blueprints/automation/kids_rewards/avisos_padres.yaml) (in Spanish for now) sends a notification to the phone (Home Assistant app) about chores waiting for review. You choose who gets it:

- **People**: the phones with the app that each person has as a tracker (Settings → People), checked on each notification. When someone changes phones, just set the new one on the person; the automation stays the same.
- **Individual phones**: in addition to the people's phones, or instead of them.

If several parents want the same settings, one automation is enough; otherwise, create one per parent. The notification goes through each phone's `notify` entity, or through the `notify.mobile_app_<phone>` service on older Home Assistant versions that don't have it. The settings:

- **When to notify**: right away, for each chore to review, or a daily summary at a set time (20:00 by default).
- **Reminders**: while something is left, every 6 hours (or the hours you choose; 0 turns them off), counting from the end of the quiet hours.
- **Quiet hours**: from 22:00 to 08:00 by default nothing arrives. The first reminder of the morning groups what was marked overnight.

To import it: Settings → Automations → Blueprints → Import, with the file's URL on GitHub, or copy it to `config/blueprints/automation/kids_rewards/`.

## Cards

The integration ships its cards and loads them into the frontend by itself; there are no resources to add. The cards follow the Home Assistant user's language (English or Spanish); their options are named in Spanish, as below.

**Family dashboard** (`custom:kids-rewards-panel-card`): one column per child with today's chores, balances and streak. Tapping «Done» marks the chore; if the child has a PIN, it's asked for with a keypad that can remember it on that dashboard. Tapping the ✓ of a chore nobody has reviewed offers «Undo» for a few seconds. With a single child (`hijos: [Lucía]`) and no `titulo`, the header is the child's: useful for one card per child.

```yaml
type: custom:kids-rewards-panel-card
titulo: Today's chores       # optional title
hijos: [Lucía, Pablo]        # optional: all children by default
mostrar_saldos: true         # show balances
mostrar_rachas: true         # show streaks
pictogramas: grande          # pictogram size: normal or grande (large)
hechas_abajo: true           # done chores at the bottom; false: all in the family's order
panel: Kitchen tablet        # name under which the dashboard remembers the PIN
```

On the dashboard, mandatory chores have a 📌 after their name; turn it off with `marcar_obligatorias: false`.

**One child** (`custom:kids-rewards-hijo-card`): a compact card with balances, streak and today's progress.

```yaml
type: custom:kids-rewards-hijo-card
hijo: Lucía
mostrar_saldos: true      # show balances (default)
mostrar_rachas: true      # show streaks (default)
progreso: obligatorias    # todas (all, default) or obligatorias (mandatory)
tap_action:               # optional: any Home Assistant action
  action: navigate
  navigation_path: /chores/lucia
```

It takes 6 grid columns and can shrink to 3; the name adapts to the width and, when it's very narrow, the avatar moves on top. With `progreso: obligatorias`, the bar counts the mandatory chores plus only the optional ones already done: with two mandatory chores and one done, 1 of 2; if the child also does an optional one, 2 of 3. That way, children with occasional chores can reach the end.

Colours follow the Home Assistant theme; the action colour, the pending colour and the chore background can be changed with `--kr-color-accion`, `--kr-color-pendiente` and `--kr-color-fondo-tarea`. Each child's avatar is an emoji or a name from the catalogue (`fox`, `panda`, `lion`, `tiger`, `bear`, `rabbit`…, in English or Spanish); if it isn't recognised, the initial is shown.

## Installation

From the Marketplace (formerly HACS):

1. Marketplace → ⋮ → Custom repositories: add `https://github.com/RafaZafra/kids-rewards-ha` with the type «Integration».
2. Search for «Kids Rewards» in the Marketplace, download it and restart Home Assistant.

The integration's icon shows from Home Assistant 2026.3 on (`brand/` folder).

By hand: copy `custom_components/kids_rewards` into Home Assistant's `config/custom_components` folder and restart.

Then:

1. In the Kids Rewards app, create a Home Assistant token: More › Devices and sessions › New token, type «Home Assistant».
2. In Home Assistant: Settings → Devices & services → Add integration → Kids Rewards, with the server URL (Kids Rewards' own, `https://kids.zafrapolo.es`, is filled in) and the token.

To change servers without losing the entities or automations: in the integration, ⋮ → Reconfigure, with the new URL. The token can be left empty if the same one works; otherwise, use one from the same family.

To update: the Marketplace tells you about each new version (its GitHub releases); by hand, copy the folder again. If only the cards changed (`www/`), reloading the dashboard's browser is enough; if the Python code changed, restart Home Assistant, which doesn't reload the code of a running integration.

The integration polls the API every 15 seconds (configurable in the options, from 15 to 600), each home at a different moment: after the first update it waits a random while, so that they don't all poll at once. When nothing has changed, the server replies with no body, but the request still counts towards the family's request quota. When a chore is marked or unmarked from Home Assistant, the integration updates right away.

## Development

```bash
# Integration (Python 3.13)
python3 -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/ruff check . && .venv/bin/pytest -q

# Cards (Node 22, TypeScript and Lit): the build goes to custom_components/kids_rewards/www
cd tarjetas && npm ci && npm run tipos && npm test && npm run build
```

## License

MIT; see [LICENSE](LICENSE).
