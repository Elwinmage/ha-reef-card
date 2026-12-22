[← Back to the main page](../../README.md)

# Aqua Medic

Aqua Medic with ha-reef-card in action:

[![Watch the video](https://img.youtube.com/vi/9Gh4YE6Ck9g/0.jpg)](https://www.youtube.com/watch?v=9Gh4YE6Ck9g)

Views for the pumps of [ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component):

| Device                            | Card view                 |
| --------------------------------- | ------------------------- |
| EcoDrift / SmartDrift (wavemaker) | `aquamedic-smartdrift`    |
| DC Runner (return pump)           | `aquamedic-dcrunner`      |
| DC Runner (skimmer pump)          | `aquamedic-dcskimmer`     |
| Reefdoser EVO 1 (dosing pump)     | `aquamedic-reefdoserevo1` |
| Reefdoser EVO 3 (dosing pump)     | `aquamedic-reefdoserevo3` |
| Reefdoser EVO 5 (dosing pump)     | `aquamedic-reefdoserevo5` |

<p align="center">
<img src="../img/aquamedic/smartdrift.png" width="30%"/>
<img src="../img/aquamedic/dcrunner.png" width="30%"/>
<img src="../img/aquamedic/dcskimmer.png" width="30%"/>
</p>

The return pump and the skimmer pump are the same hardware: the card shows a
role picker until the **Pump role** select of the integration is set, then
switches to the matching view on its own.

<img src="../img/aquamedic/role_picker.png"/>

## What the view shows

The card is divided into 4 zones:

1. Top band
2. Faults
3. Speed
4. Time-slot program

<img src="../img/aquamedic/aquamedic_zones.png"/>

## Top band

<img src="../img/aquamedic/zone_1.png"/>

Power, feeding pause, timer and 0-10V control, each a click
away from being toggled; the cog opens the settings (every entity of the
pump, its role and its fault sensors). A SmartDrift adds the pulse / tide
switch and its wave mode (click: more-info).

## Faults

<img src="../img/aquamedic/zone_2.png"/>

A blinking line names the faults the pump raises (dry run,
locked rotor, overtemperature…). Nothing is drawn while the pump is healthy.

## Speed

<img src="../img/aquamedic/zone_3.png"/>

A ring on the picture and a slider under it (motor speed on a DC
Runner, flow on a SmartDrift, which also gets a wave frequency slider). On
a SmartDrift the ring is fitted on the front cap of the pump, the figure in
its centre. Both disappear while the pump is driven by its 0-10V input,
since the integration then locks the speed. The slider keeps its new value
on release, until the pump reports it.

## Time-slot program

<img src="../img/aquamedic/zone_4.png"/>

The day from 00:00 to 24:00, one block per slot —
its height is the programmed speed, a feeding pause is dashed over the full
height, a stop is a thin bar on the base line. A red cursor marks the
current time. The graph is dimmed while the timer is off, because the pump
then ignores the program.

## Animations

The picture shows what the pump is doing:

- **SmartDrift / EcoDrift**: four wavy jets fan out of the front of the
  pump. They swell at the pace of the wave frequency, and stay steady in
  constant flow mode.
- **DC Runner**: water is drawn into the inlet and pushed up out of the
  outlet.
- **DC Skimmer**: the foaming picture while the pump runs, the idle one when
  it is off or held by the feeding pause; bands rise in the reaction
  chamber, faster with the motor speed, and bubbles pop in the collection
  cup. There is no full-cup state: the Aqua Medic firmware does not detect
  it.

The water travels faster as the speed rises. Nothing is drawn while the pump
is off, held by the feeding pause, or at 0 %.

## Editing the program

<img src="../img/aquamedic/schedule_editor.png"/>

Click the graph (or hold the timer icon) to open the editor: one row per
slot with its start, end, mode and value (speed in %, or minutes for a
feeding pause), plus frequency and tide on a SmartDrift. Slots can be added
and removed. **Save** rewrites the whole program of the pump through
the `aquamedic.set_schedule` service; **Cancel** changes nothing.

The editor enforces what the pump accepts: slots cannot overlap nor cross
midnight (write a night window as two slots), a DC Runner slot runs at 30 %
or more, a feeding pause lasts 1 to 60 minutes, and a pump holds 48 slots.

> [!NOTE]
> The program needs ha-aquamedic-component with the `schedule` sensor. With
> an older version the graph is simply not drawn.

> [!NOTE]
> A DC Runner with the legacy firmware (speed named `flow`, no timer) uses
> the same views: the elements it lacks are hidden.

## Reefdoser EVO 1 / EVO 3 / EVO 5

The Reefdoser EVO with ha-reef-card in action:

[![Watch the video](https://img.youtube.com/vi/NVk8CmkF0Xc/0.jpg)](https://www.youtube.com/watch?v=NVk8CmkF0Xc)

<p align="center">
<img src="../img/aquamedic/reefdoser_evo5.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo3.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo1.png" width="32%"/>
</p>

The dosing pumps are drawn like a [ReefDose](reefdose.md): one bottle per
head, linked by a tube of the head colour to the pins of its head, and the
doses still to come today on the right.

> [!IMPORTANT]
> The pump knows nothing of what it doses and counts no dose. The
> supplement, the bottle and the stock of each head are kept by
> ha-aquamedic-component (needs a version with the supplements catalog):
> every minute it takes from each bottle what the dose table planned. The
> supplements come from the same catalog as the ReefDose, so the bottles show
> without the redsea integration.

- **Circle on each rotor**: volume dosed today out of the daily volume, and
  the doses given out of the doses of the day (planned, not measured). Grey
  while the schedule of the channel or the pump is off. Click: head
  configuration; hold: schedule of the channel on/off.
- **Hand next to the circle**: manual run of the channel. Click: a dialog
  with the switch; hold: switch it at once. It blinks while the pump runs; turn
  it off once done.
- **Bottle**: click the empty bottle to pick the supplement in the catalog,
  then its size; click a bottle to set its level or remove the supplement. The
  bar along the bottle is the level, with the days left; the bottle warns when
  the days left fall under the **Stock alert** of the pump (cog).
- **Queue**: the doses of the day still to come, in the head colours.

<img src="../img/aquamedic/reefdoser_head_configuration.png" width="60%"/>

The head configuration holds the schedule switch and the interval of the
channel (days skipped between two dosing days), the manual run, the
calibration (the EVO calibrates one channel at a time: channel, amount,
calibration switch, measured time) and the **dose table**: up to 24 doses, a
time and a whole number of mL each. **Save schedule** rewrites the table of
the channel through `aquamedic.set_doser_schedule`.

> [!NOTE]
> With an interval, the pump doses one day out of interval + 1, on days it
> chooses: the volume taken from the bottle is spread over every day.

### Assisted dosing

Like a ReefDose head, a channel can propose its daily dose from your test
results ([ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component)):
pick **Assisted dosing** in the dose regulation select of the head
configuration, then open **Assisted dosing**. The dialog, the settings and the
test history are those of the
[ReefDose](reefdose.md#dose-regulation). A test recorded in the ReefTank
aquarium of the pump reaches the channel at once. An applied dose rescales
the dose table at its times, in whole mL.

From the water test to the pump: KH by titration, iodine with a colour card, then with [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), which reads the vial in place of the eye and sends the value (example values):

<img src="../img/demo/assisted-dosing.webp" width="800" alt="Assisted dosing on a ReefDose, a Reefdoser EVO and a Chihiros pump"/>

## Layout

Each view has its own box and its own placement, in the `PICTURE` and
`LAYOUT` constants of its mapping (`dcrunner.mapping.ts`,
`dcskimmer.mapping.ts`, `smartdrift.mapping.ts`): where the picture sits, the
centre of each icon, the centre and size of the speed ring. Points drawn on
the picture are given in percentages of the picture, so resizing or moving
it moves them along. Like any element, they can also be overridden from the
card configuration.

---

[← Back to the main page](../../README.md)
