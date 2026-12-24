[← Back to the main page](../../README.md)

# Common alarm and water parameters

Two small cards come with the reef card. They need no device selection.

## Common alarm (`custom:reef-alarms-card`)

One indicator for every alarm of the reef: green **OK** while nothing is wrong, red with the number of alarms as soon as one is on. A tap lists the alarms in progress, with their device and since when; a tap on one opens its entity.

An alarm is a binary sensor of a reef integration (redsea, aquamedic, reeftank, reef_maintenance) whose device class tells a problem (problem, safety, moisture for a leak, battery for a low battery…) and which is on.

```yaml
type: custom:reef-alarms-card
title: Aquarium # optional
entities: # more alarms, from any integration
  - binary_sensor.sump_float
exclude: # alarms not to show
  - binary_sensor.reefdose_head_3_regulation_alarm
integrations: [redsea, reeftank] # optional, default: the reef integrations
device_classes: [problem, moisture] # optional
```

On an [aquarium view](aquarium.md), the scene editor adds it with **+ Common alarm** (Elements tab): a marker you place anywhere on the picture (needs reeftank with the `alarms` role).

## Water parameters (`custom:reef-parameters-card`)

One chart per parameter followed (KH, Ca, Mg, Fe…), drawn over its green (desired), orange (acceptable) and red (danger) zones; the last value takes the colour of its zone.

Without `parameters`, the card follows what the integrations already back: the chemistry sensors of the reeftank integration first — the canonical source, the one a hand-entered test is filed against — then a ReefDose head in assisted dosing for a chemistry reeftank does not cover. For both, the chart is drawn from the results the integration keeps, and the ✎ button opens them to add one at a past date, correct or delete one. Any other entity (a test logged by an automation, an ICP result…) is drawn from the recorder.

### Following one aquarium

With `aquarium`, the card follows that tank alone: the chemistry sensors filed against it and the ReefDose heads placed in it, never another tank's. The visual editor lists the aquariums and writes their **id**, not their name, so renaming a tank — or an entity — changes nothing. The heading then carries the aquarium's name unless `title` says otherwise.

`parameters` is then read as **overrides** merged over the aquarium's own list: a source of your own, a `name`, `ranges`, or `hide: true` to drop a chemistry. A chemistry tested for the first time shows up by itself, and the configuration only carries what you changed.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Without `aquarium`, the list replaces the defaults instead, as it always did, and the chemistries of every aquarium are mixed in the same card.

```yaml
type: custom:reef-parameters-card
title: Water tests # optional
days: 90 # window of the charts (default 90)
parameters:
  - parameter: kh
    entity: sensor.reefdose_head_1_last_test_result
  - parameter: fe
    entity: sensor.iron_tests
    name: Iron
    ranges: [0.002, 0.005, 0.02, 0.05] # acceptable low, desired low, desired high, acceptable high
```

`ranges` are optional for `kh ca mg k no2 no3 po4 i fe salinity ph`, which have usual zones; the `ranges` attribute of the entity wins when it has one.

### Bar or gauge, colours, water

These options apply to the whole card and are all in the visual editor:

| Option          | Values                                      | Effect                                                                                                                        |
| --------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (default), `gauge`                    | A bar with a marker, or a dial with a needle                                                                                  |
| `columns`       | automatic (default), `1` to `6`             | Tiles side by side, lighter when they are narrow; on a phone, as many as fit. Automatic: two, one on a phone                  |
| `water`         | automatic (default), `marine`, `freshwater` | Water the default bounds are taken for. Automatic: the water of the aquarium followed, reef without one                       |
| `stats`         | `true` (default), `false`                   | Minimum, average and maximum over the window, the extremes with their date                                                    |
| `graph_fill`    | `true` (default), `false`                   | The area under the curves is shaded in the colours of the zones                                                               |
| `colors`        | five colours                                | Colours of the zones: danger low, acceptable low, desired, acceptable high, danger high. `null` keeps the colour of the theme |

A parameter can have its own `ranges` and `colors`: in the editor, each colour stands between the bounds of its zone, and ↺ goes back to the defaults.

```yaml
type: custom:reef-parameters-card
display_style: gauge
water: freshwater
colors: ["#039be5", "#4fc3f7", null, null, null] # blue when too low
parameters:
  - chemistry: temperature
    source: sensor.seneye_temperature
    ranges: [27, 27.4, 28, 28.5]
  - chemistry: par
    source: sensor.seneye_par
```

The curve takes the colour of the zone of each of its values, not the one of the last value.

In freshwater, `temperature ph kh no2 no3 po4 o2` have usual bounds of their own and `nh3 nh4` keep theirs; the others are shown without zones until you give them `ranges`. Default bounds follow the unit of the sensor (NH4 in ppb or ppm, °C or °F); the `ranges` you type are in that unit.

`par`, `lux` and `kelvin` (light) have no usual bounds: they depend on the corals and on the hour. Give them `ranges` to get a gauge.

### Sizes (card-mod)

The height of the graph and of the bar, and the size of the value, can be changed with [card-mod](https://github.com/thomasloven/lovelace-card-mod). Keep `ha-card` at the start of each rule: without it, the styles of the card win.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* graph */
    ha-card .gauge { height: 18px; } /* bar */
    ha-card .value b { font-size: 34px; } /* value */
```

### Order of the parameters

In the visual editor, the followed chemistries are listed first, in the order the card shows them: drag them by their handle (or use the ▲ ▼ buttons when Home Assistant has not loaded its sorting component). Under an aquarium, the order is written as `order`; the chemistries it leaves out come after, so a chemistry tested for the first time still shows up, at the end. Without an aquarium, the order of `parameters` is the order of the card.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

The gauge never goes below zero when the bounds of a chemistry are all positive (a concentration).
