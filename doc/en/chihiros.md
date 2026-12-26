[← Back to the main page](../../README.md)

# Chihiros dosing pumps

The card draws the Chihiros dosing pumps (2 and 4 heads) like a Reefdoser EVO: the pump, one bottle per head with its level and the days it lasts, the circle of the day (dosed today / daily dose) and the queue of the doses still to come today.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## What is needed

| Integration                                                                                                                                        | Role                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Drives the pump over Bluetooth: schedules, manual doses, counters, containers, calibration                                                          |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Tells the heads apart for the card, and adds what the pump has not: the supplement of a head, its **assisted dosing** and its **maintenance tasks** |

The chihiros integration is used as it is, nothing is asked of it: the head an entity belongs to is only written in its unique id, which a card cannot read. ReefTank publishes the map of the pump's entities, head by head (`doser_heads` sensor, on the pump's device). Without ReefTank the card says so instead of drawing the pump, with a button to install it from HACS and one to add the integration; when ReefTank is loaded but has not mapped the pump yet (older version, pump found before a reload), a button opens the integration.

As soon as it drives a pump, ReefTank downloads the **water tests**, **parameters** and **supplements** of the [ReefTech catalog](https://github.com/Elwinmage/reeftech-catalog) and keeps them up to date (a _ReefTank dosing catalog_ device, with an update entity per section, an automatic update switch and an _Update now_ button): the test kits offered by the assisted dosing, their reading tables, the targets and tolerances of the parameters. Before the first download, or offline, the snapshot shipped with ReefTank is used.

Both chihiros integrations work, whichever is installed: TheMicDiet's (a `set_dosing_schedule` service; before 2.0.0, schedule editor entities) and SH1FT-W's (a `set_dosing_program` service; only the legacy 4-channel `DYDOSE` pumps). ReefTank reads and writes each one its own way and gives the card the same map and the same program. SH1FT-W's integration has no 24-hour program, takes one custom period, and calibrates with its `chihiros.calibrate_pump` action.

The pump is recognised by its manufacturer and model (`Chihiros` / `Dosing Pump`); lamps, stirrers and heaters of the same integration are left out. The view follows the number of heads set in the chihiros integration (Configure): 2 or 4 (8 is drawn as 4 for now).

## The view

### 1. The pump

- **⚙**: the calibration. _Calibrate pump_ opens a Home Assistant repair (bell, or Settings > System > Repairs) running the vendor app's wizard for a head. The calibration maintenance task of the head is then marked done by itself.
- **🔧**: the maintenance tasks of the pump (orange when one is close, blinking when overdue).

### 2. A head

- **Circle**: dosed today against the daily dose. Tap: the head configuration; hold: schedule on/off.
- **Cup**: a manual dose of the volume set in its dialog.
- **Bottle**: the supplement of the head, its level and the days it lasts. Tap: the supplement, chosen in the supplements catalog like on a ReefDose (picture, brand, sizes); then a button per size it is sold in sets the container size of the integration and marks the bottle full. Afterwards, tap opens the container (size, content, refilled, days left, total dosed, last calibration).

### 3. Head configuration

- **Schedule**: the ReefDose editor — single, 24 hours, timer, custom, the days — with the types and the number of doses or periods the head's integration takes. _Save_ sends it to the pump through ReefTank (`reeftank.doser_schedule`), nothing reaches the pump before.
- **Program set in the Chihiros app**: the pump cannot give it back, so the card does not know it. Until a whole day has been seen, the circle shows what is dosed without a target; then ReefTank estimates the program from the doses the pump counts (volume, times to about 5 minutes, only the days a dose was seen on; a manual dose from the app counts in it), for the circle, the queue and the editor. _Save_ replaces the program of the app: check the days and the volumes first, then stop editing it in the app.
- **Assisted dosing**: as on a ReefDose (see [assisted dosing](reefdose.md)): ReefTank proposes a daily dose from your tests, recorded in the aquarium the pump is placed on (or the only aquarium), read with a test kit of the catalog or typed in. Applying it writes the daily dose (or rescales the timer doses) and saves the schedule. Tests are those of the aquarium: correcting or deleting one there is enough.

  From the water test to the pump: KH by titration, iodine with a colour card, then with [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), which reads the vial in place of the eye and sends the value (example values):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Assisted dosing on a ReefDose, a Reefdoser EVO and a Chihiros pump"/>

### 4. Queue

The doses still to come today, from the single, 24-hour and timer programs of the heads whose schedule runs (the pump splits a custom program itself: it is not listed).

## Maintenance tasks (ReefTank)

| Task             | Default  | Range                                              |
| ---------------- | -------- | -------------------------------------------------- |
| Head calibration | 4 weeks  | 1 to 26 weeks — done by itself after a calibration |
| Tube replacement | 6 months | 1 to 24 months                                     |

## Translation keys

The card and ReefTank find the entities of the chihiros integration by their translation keys. `scripts/check_third_party.py` checks them against its repository at each commit and every week (workflow _Third-party translations_, which opens a pull request when a key was renamed upstream).
