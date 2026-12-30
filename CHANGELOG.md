# UNRELEASED

## MODIFICATIONS

### VSON WP8615 dual-port fish feeder

- New view for the WP8615 of ha-vson-component (v1.1.0 or later): its own
  picture, and for each port the last feeding, the schedule and the "feed now"
  button. It is also pictured in the aquarium view and on the RSPower sockets.

### Assisted dosing

- A titration can be typed in as what is left in the 1 mL syringe, next to the
  reagent used (needs the matching version of ha-reefbeat-component,
  ha-reeftank-component or ha-aquamedic-component; the row is absent before).

### Lighter card

- The images are no longer embedded in `ha-reef-card.js`, which goes from 29 MB
  to about 2 MB: they are files next to it, still on your own server, and the
  browser only loads those of the devices displayed. The smallest ones stay in
  the file.
- They are now WebP, 7 times lighter. The build does the conversion
  (`vite.config.webp.ts`); the originals in `src/img` do not change.
- HACS installs them with the card. For a manual installation, copy all the
  files of the release, not only `ha-reef-card.js`.

### Update of the card

- A page left open tells when another build of the card is on the server, with
  a button to reload on it (HACS update, or a file copied by hand). The build
  writes a fingerprint in the bundle and at its end; the running card reads the
  last bytes of the file every 5 minutes, and when the page is shown again.

### Water parameters card (#139, #140)

- The value can be shown on a dial (`display_style: gauge`) instead of the bar.
- The colours of the five zones can be set, for the card or for one parameter
  (`colors`), next to the bounds in the editor.
- The curve is coloured by its values (a gradient between the zones) and no
  longer by the last one.
- Minimum, average and maximum over the window, with the date of the extremes
  (`stats: false` hides them).
- New light parameters: PAR, lux and colour temperature, without usual bounds.
  They are also read from the parameters catalog (units `umol_m2_s`, `lux`,
  `kelvin`).
- Freshwater bounds (`water: freshwater`), taken by themselves when the
  ReefTank aquarium followed is a freshwater one.
- On the bar, the zone the value is in is bright and the others dimmed (#141).
- Number of columns (`columns`, 1 to 6, in the editor); narrow tiles
  are lighter, and a phone shows as many as fit (#142).
- The curves are shaded down to the bottom of the graph, each part in the
  colour of the curve above it (#143);
  `graph_fill: false`, or its check box, removes it.
- The sizes can be set with card-mod (recipe in the documentation, #144); the
  marker of the bar now follows its height.

### Seneye monitors (#136)

- New view for the Seneye Reef, Home and Pond monitors, read through the
  [seneye](https://github.com/krisrice1990-alt/seneye) integration, used as
  it is. The monitor is drawn without its printed icons, which the view puts
  back coloured by their reading: temperature, NH3 and pH (green in the band
  of the parameter, orange outside it, red beyond the acceptable range, grey
  without a value), each with the trend Seneye measures (↗, ↘, ≈); the slide
  life as a ring; power and cloud (disconnected, stale readings). Out of the
  water and maintenance are shown on the monitor; NH4, O2 and the light
  readings of a Reef are listed beside it.
- Two looks, chosen in the editor (`display_style`): `rings` and `gauges`
  (each dial a gauge of the range, the value in the middle). The bands are
  those of the parameters catalog (new `nh3`, `nh4`, `o2` there and in the
  built-in tables); a Home or Pond monitor reads Seneye's own alert for its
  temperature and pH, reef bands not applying. `ranges` overrides them.
- The integration has no translation keys: its entities are found by the
  object ids derived from their names, then by device class or name.
  `scripts/check_third_party.py` now also follows an integration by the keys
  and names of its Python entity descriptions (`python` in
  `third_party.json`) and checks the names the card lists (`names` on the
  consumer, `--update` writes a new one).
- The `mg_l` unit of the parameters catalog now shows as mg/L (O2).
- What is written on the monitor is dark grey whatever the theme: it could not
  be read with a dark one.
- The default bands can be the freshwater ones (`water`, by default the water
  of the ReefTank aquarium the monitor is in), and the bounds of each reading
  are set in the editor.
- What each gauge measures is written beside it: its mark (thermometer, NH3,
  pH, slide), its unit, or both (`show_icons`, `show_units`, two check boxes in
  the editor). The slide icon is now `mdi:sim-outline`.
- Light spectrum of a Seneye: the shares of red, green and blue as three bars
  beside the monitor (`show_spectrum`), titled PAR or Lux after their source,
  when the integration reads them from seneye.me.
- The light spectrum can also be a curve through the three values, the raw
  spectrum (`spectrum_style: curve`, chosen in the editor): raw data of the
  sensor, without the correction seneye.me applies to its graphs.
- The dials no longer slide down the monitor when the list beside it is longer.
- The readings can be ordered and hidden (`readings`; in the editor, by the
  handle of the parameters card): the first
  four are on the monitor, the others beside it, as a list or as gauges
  (`side_style`, #145). PAR and lux can be given bounds. The brand is no longer
  on the picture of the view: the fourth dial has its mark on its left and a
  trend, as the others.
- The options for the icons and the units work in every look, rings and list
  included, and are always in the editor. A ring now has its value on its left,
  or inside when the icons are hidden.

- The slide is no longer shown twice, on the monitor and beside it, as long as
  the readings were not ordered.
- When the integration has no recent light spectrum, the view says so ("No
  recent reading") instead of hiding the spectrum. It stays hidden when the
  integration does not provide it.

### ReefControl

- The temperature of the summary bar takes the colour of its level, as the
  other readings; it was always white. The fused temperature has no bounds of
  its own: it takes the strictest ones of the probes it comes from, also for
  the bands of its history.

### Chihiros dosing pumps (#135)

- Version 2.0.0 of TheMicDiet's integration, which removed its schedule editor
  entities, is supported (needs the matching version of ha-reeftank-component).
  `scripts/check_third_party.py` also reads the keys from
  `translations/en.json`, and says so when it finds no key at all instead of
  reporting each one as removed.
- A head programmed in the Chihiros app was drawn off, with a daily dose it
  does not have (the 1 mL default of the schedule editor). The pump cannot give
  its program back: the head is now on, with what it doses, and, after a whole
  day, the program ReefTank estimates from the doses counted, in the circle,
  the queue and the schedule editor (needs the matching version of
  ha-reeftank-component). The days left are no longer shown as "unknown".
- New views for the Chihiros dosing pumps (2 and 4 heads), driven by either
  `chihiros` integration —
  [TheMicDiet's](https://github.com/TheMicDiet/chihiros-led-control) or
  [SH1FT-W's](https://github.com/SH1FT-W/chihiros) — and drawn like a
  Reefdoser EVO: bottle and level per head, circle of the day, manual dose,
  calibration, queue of the day. The integrations are used as they are:
  ha-reeftank-component maps their entities head by head and adds the
  supplement, the program, the assisted dosing and the maintenance tasks of
  the heads. Without ReefTank, the view says it is needed, with buttons to
  install it from HACS and add the integration (or to open it when it is
  loaded but has not mapped the pump yet).
- The supplement of a head is picked in the supplements catalog, as on a
  ReefDose (picture, brand, sizes), then a button per size sets the bottle.
  The supplements catalog is also read from reeftank
  (`reeftank/dosing/catalog`, section `supplements`) when neither redsea nor
  aquamedic is loaded.
- The program of a head is edited with the ReefDose schedule editor, with the
  types and the number of doses its integration takes, and sent through
  reeftank (`reeftank.doser_schedule`). The editor takes these options from
  the head (`schedule_editor()`); a timer interval now shows its own volume.
- `scripts/check_third_party.py`: the translation keys of the third-party
  integrations we use are our ids; checked against their repositories (both
  chihiros integrations) at each commit (pre-commit) and every week (workflow
  _Third-party translations_, which opens a pull request when a key was
  renamed upstream).

## FIXES

- NH4 given in ppb (the default of the seneye integration since 0.3.5) was
  judged by bounds in ppm, so always in alert. Default bounds are now converted
  to the unit of the sensor (ppb, ppm, mg/L, °C, °F).
- Charts over more than 10 days only showed the last 10, the time Home
  Assistant keeps its 5-minute statistics: they read the hourly ones.
- The curve of a ReefTank parameter measured by a monitor (Seneye) stayed empty
  without a manual test: it is read from the recorder.

- Dragging in the aquarium editor (decor, lasso, zones, sand line, plants),
  the sliders and the ReefLed editors no longer breaks when the browser
  refuses to capture the pointer (a pointer already cancelled or released):
  `setPointerCapture` throws `NotFoundError` then, which stopped the gesture
  before it started. jsdom 31.1 does the same, which made 11 editor tests fail
  in CI. Capture and release now go through `utils/pointer.ts`.
- `scripts/check_third_party.py` no longer breaks the commit it checks
  ("invalid object ... for '.github/ISSUE_TEMPLATE/bug_report.yml'", "Error
  building trees"). Run as a hook, it inherited the `GIT_INDEX_FILE` that
  `git commit` exports, so cloning or updating a third-party checkout wrote
  that checkout's files into the index of our commit. Its git commands now run
  without the `GIT_*` variables.

# v2.10.1

## MODIFICATIONS

### Assisted dosing: the buttons confirm their press

- The record, apply and dismiss buttons of the **Assisted dosing** dialog (a
  ReefDose head, a Reefdoser EVO channel) and the record button of the brine
  dialog now show a notification once Home Assistant has carried out the
  press: "Measurement recorded", "Proposed dose applied", "Proposed dose
  dismissed". Nothing in the dialog showed that the press had been taken
  into account. A press that fails is reported by Home Assistant, as before.
- A row of a dialog names such a message with `press_message`; the option is
  taken out of the row before it reaches Home Assistant, which does not know
  it.

# v2.10.0

## MODIFICATIONS

### Aquarium view: resolution and options per browser

- The fish and corals of the aquarium view measure the frame rate: while the
  display cannot keep up, the resolution of their canvas steps down, and goes
  back up when it can (`adaptive_resolution`, on by default).
- `max_pixel_ratio` caps that resolution (a wall tablet), `show_fps` shows the
  frame rate, the resolution and the id of the browser in a corner.
- `browsers` gives options per browser: an id, or a pattern with `*`, mapped
  to the options it changes (`render`, `max_pixel_ratio`…). A browser is named
  once with `?browser_id=<name>` in the address; the id is shared with the
  House View card (whose editor can also set it), and the browser_mod id is
  used when none was chosen.

# v2.9.0

## MODIFICATIONS

### Reefdoser EVO: assisted dosing

- The head configuration of an EVO channel offers the dose regulation of
  ha-aquamedic-component: mode select and the **Assisted dosing** dialog of the
  ReefDose (status, proposed dose, test kit, test history, settings), whose
  entities the channel now has under the same names.
- The test history of an EVO channel goes through the aquamedic actions
  (`record_measurement`, `update_measurement`, `delete_measurement`).

### Test history: edit and delete for ReefTank results

- The test history of a ReefTank chemistry (parameters card) now offers edit
  and delete like the one of a ReefDose head, through the new
  `reeftank.water_test_update` and `reeftank.water_test_delete` actions (needs
  the ReefTank version that has them).
- A ReefDose head whose computed dose stays within 5 % of the current one now
  shows **Current dose confirmed**, with the current dose as the proposed dose
  (redsea integration).

# v2.8.0

## MODIFICATIONS

### ReefControl: probes switched off, and all of them at once for a cleaning

- A probe whose **enabled** switch is off is greyed out, picture and readings
  (it no longer blinks as unplugged); its readings are greyed and struck
  through in the summary bar and no longer count in its alarm, its trend or
  the temperature it shows.
- A spray bottle button on the ReefSense box switches every probe off at once
  (to clean them), then back on. It turns orange and blinks while every probe
  is off.

### Aqua Medic Reefdoser EVO 1, EVO 3 and EVO 5

- New views for the Aqua Medic dosing pumps of ha-aquamedic-component, drawn
  like a ReefDose: a circle on each rotor (dosed today out of the daily dose,
  doses given out of the doses of the day), one bottle per head linked to its
  pins by a tube of the head colour, its level and days left along the bottle,
  the stock alert, and the queue of the doses still to come today.
- Supplement and bottle are picked as on the ReefDose (catalog, then size);
  the head configuration sets the schedule and the interval of the channel,
  the manual run, the calibration, and edits the dose table (up to 24 doses,
  saved with `aquamedic.set_doser_schedule`).
- Needs a version of ha-aquamedic-component that keeps the supplements and the
  stock of the heads (the pump knows neither) and serves the supplements
  catalog: the bottles show without the redsea integration, the card now
  reads the catalog of whichever of the two is loaded.

# v2.7.0

## MODIFICATIONS

### ReefMat: the alarm of a roller running away

- A blinking ⏩ shows up next to the total length used as soon as the roller
  winds more mat than it should: it is the new **Runaway Consumption** sensor
  of the redsea integration (hidden when the integration does not have it
  yet). Being a problem sensor, it also joins the common alarm of the reef.
- A click opens the watch — what the window measured, its threshold and its
  length, both editable — and says what to look at first: not the mat, but
  what holds the water back under the roll (a clogged carbon bag, a sock, a
  blocked return). The same dialog is reached from the settings of the mat
  while no alarm is on.

# v2.6.0

## MODIFICATIONS

### ReefRun: the deviations of the day stay on the speed schedule

- The speed chart no longer shows only the gap of the moment: the real speed is
  now read from the recorder for the whole day and traced in red wherever it
  left the schedule, over a lighter band down to the axis. A period of auto
  regulation — a skimmer that lowered its own speed while the water column rose
  — is readable at a glance, long after it ended.
- The trace follows the live value between two reads of the recorder, so a
  deviation shows up at once. It can be tuned per element with `show_history`,
  `history_color` and `history_fill_alpha`, and reuses `deviation_threshold`.
- The skimmer card shows the warning of the ReefBeat app, next to the
  over-skimming switch, fed by the new **Auto regulation** sensor of the redsea
  integration (and hidden when the integration does not have it yet). Being a
  problem sensor, it also joins the common alarm of the reef.

### Aquarium view: invertebrates, and a livestock panel that folds

- The **Livestock** tab of the scene editor is now four groups — fish,
  invertebrates, corals, plants — that open one at a time, each saying how much
  it holds. Inside one, a species shows its picture and its name only: a click
  on either opens its settings, and opens them for one species at a time.
  Clicking a coral or a plant on the picture, or placing one, opens it too.
- **Invertebrates** join the inventory (`kind: invertebrate`, species of the
  `invertebrates` section of the reeftank-catalog). What a species carries as
  `movement` is the surface it is bound to, shown next to its name in the
  editor: it crawls on the sand, grazes the glass, walks the rock, swims, or is
  settled for good. Shrimps, crabs and snails are moved and drawn by the same
  code as the fish (clips `swim`, `idle` and `turn`, a still picture for a
  species filmed in one frame), at a pace that suits their surface.
- A **settled** species (a clam, a feather duster) is drawn where its home is
  placed: picking one in the editor arms the home tool straight away, and the
  line says so until a spot is given. It sways with the current when the
  catalog says how supple it is (`flex`, `period_s`), the sheet of bends being
  generated as the plants' one is.
- A species that **digs** its burrow (`behavior.digs`, a pistol shrimp) now
  works at its mouth now and then, half out, and pushes the sand it shifts out
  of the hole: a puff that rises, drifts with the current and settles back.

### Water parameters and tests from the reeftech-catalog

- **NO2** (nitrite) joins the chemistries the parameters card follows, with its
  own zones; nothing doses it, so it is never offered on a ReefDose head.
- The parameters card can follow **one aquarium** (`aquarium`, the id the
  editor writes): its chemistry sensors and the ReefDose heads placed in it,
  and its name in the heading. With two tanks, each card keeps to its own
  instead of taking whichever sensor came first. `parameters` then holds only
  the overrides — another source, other bounds, `hide: true` — merged over the
  aquarium's list, so a chemistry tested later turns up by itself. Without
  `aquarium` nothing changes.

## FIXES

### RSRUN schedule

- A step of the schedule now takes effect on its own start minute, as the
  device applies it. It used to read as a one-minute gap between the schedule
  and the real speed at every change of the day.

# v2.3.0

## MODIFICATIONS

### Water parameters and tests from the reeftech-catalog

- ReefDose, assisted dosing: the **Test kit** list now holds the water tests of
  the catalog (a ⚠ warning shows under it when the table of the chosen test was
  not verified) and **Reagent used** is the amount used, in mL or drops. The
  result is worked out by the integration (needs the matching version of
  ha-reefbeat-component).
- The parameters card takes the units and the zones (acceptable / desired) of
  the `parameters` catalog from the integration; the built-in values stay the
  fallback.
- ReefControl-Power: a socket can be linked to a piece of **equipment** of the
  catalog (heater, fan, pump...), chosen by category, brand and model
  (`linked_equipment`, or `category:<id>`): its picture, else the picture or
  icon of its category, is drawn on the socket. Needs the Reef maintenance
  integration; exclusive with a linked device.
- Under the equipment picker, **Keep its maintenance** has the Reef maintenance
  integration create the equipment with the tasks of the catalog
  (`linked_maintenance` records its id), **Stop keeping it** removes it. The
  tasks show up in the maintenance view like the others.

### ReefATO+: no more "Missing state" with an infinite tank (#127)

- With _Infinite tank_ on an ATO+ on automatic refill, the device reports no
  volume: the water level printed "Missing state" above the tank. It is now
  hidden while `volume_left` has no usable state, and comes back as soon as a
  volume is reported.

### ReefMat: display precision of the entities (#128)

- New `format_entity_state` option on `common-sensor`: the state is printed by
  Home Assistant (`formatEntityState`), so the display precision set on the
  entity is honoured and the unit comes with the text.
- Used by the ReefMat total usage, remaining length, daily average and custom
  advance sensors, which showed every decimal the integration reports.

### VSON: integration domain renamed to `vson_cloud`

- ha-vson-component moved from the `vson` domain to `vson_cloud`: the card
  recognises its devices under the new domain (the former one stays known).

# v2.1.0

## MODIFICATIONS

### ReefDose: supplements from the redsea integration (reeftech-catalog)

- The card no longer bundles the supplement list nor the bottle pictures
  (`supplements_list.ts`, `public/img/supplements/`): it reads them from the
  redsea integration (`redsea/catalog`), which keeps the supplements catalog
  of [reeftech-catalog](https://github.com/Elwinmage/reeftech-catalog) up to
  date. A new supplement or picture no longer needs a release of the card;
  the list reloads by itself when a catalog release is installed.
- No more synchronous HTTP request per head to find out whether a bottle
  picture exists: the catalog says it.
- _Ask for a picture_ now opens an issue on reeftech-catalog.
- The supplements of the ReefDose pages are generated from a
  `../reeftech-catalog` checkout (`scripts/supplement_img.py`), pictures
  linked on its main branch; `update_supplements_list.py` is gone.
- Needs the redsea integration with the supplements catalog (next release).

# v2.0.1

## MODIFICATIONS

### ReefDose: ReefCare parts as standalone supplements

- The four ReefCare parts are now standalone supplements too (supplement
  list synced from the redsea integration): a head can be given one part
  alone from the add supplement dialog, with its picture, its details and
  its container sizes. The supplements page of the documentation lists them.
- Renaming a container: the display name is set once `other` is selected in
  the supplement select, instead of at the same time (Home Assistant warned
  that the `supplement_display_name` text was unavailable and dropped it).

# v2.0.0

## MODIFICATIONS

### ReefDose: daily dose to 0.1 mL in assisted dosing, compensation doses

- The assisted dosing dialog showed the daily dose sensor (whole mL, read
  only): it now shows the daily dose number, set to 0.1 mL as the doser
  takes it.
- The dose history names the compensation doses (the rest of a lowered
  daily dose, offered by the ReefBeat app) instead of showing them as
  scheduled.

### ReefDose: estimated start of a dose

- A dose missing from the dosing queue (the one at midnight, a manual one
  from the ReefBeat app) now has a start and a duration, estimated by the
  redsea integration from the flow of its head (`start_estimated`): the
  dose history shows them with a "≈" (tooltip: estimated from the flow of
  the head).

### Messages: where they came from, and the history from the config dialog

- After its date, a message or an alert tells where it came from: **Home
  Assistant** (an answer to a push of Home Assistant) or the **ReefBeat
  app** (an answer to a command of the app, relayed by Poseidon), in the
  scrolling banner and in the message history (the `origin` attribute of
  the message sensors and of the history entries, redsea integration). The
  entries older than it show none.
- The config dialog of every ReefBeat device (ReefATO+, ReefControl,
  ReefDose, ReefLED, ReefMat, ReefPower, ReefRun, ReefWave) ends with a
  **Message history** button: the banners that open it too are not shown
  while there is no message. Closing the history goes back to the config
  dialog. Not for a virtual ReefLED, which has no messages of its own.

### ReefDose: history of the doses of a head

- The configuration dialog of a head gets a **Dose history** button, shown
  only while its doser is in Poseidon mode (its `poseidon_last_dose` sensor
  is available): a ReefDose only tells its doses then.
- The history lists the doses of the head, newest first, by day: start →
  end, duration, volume, scheduled or manual (a manual dose from the
  ReefBeat app has no start). Last 24 h, 7 or 31 days, or everything kept
  (30 days by default), with the total volume of the period. It reloads by
  itself when a new dose comes in while it is open.
- Read from the `redsea.get_doses` action of the redsea integration.

### Fix: dialogs wider than the card on a phone

- A dialog never gets wider than the card any more: a wide content (the
  intervals of the ReefDose schedule editor, for one) used to push it over
  both sides of the card, leaving its edges out of reach. The content
  shrinks with the dialog, and only what cannot shrink scrolls inside it.
- ReefDose schedule: the fields of an interval (start, end, number of
  doses, speed / volume) go on two lines when the card is narrow.
- Smaller dialog paddings on phones; the maintenance list and the message
  history of a device dialog follow the dialog width.

### Poseidon shortcut

- Every Red Sea device shows a trident once it has the Poseidon entities of
  the redsea integration (its keys are known): in the device's "on" colour
  in Poseidon mode, its "off" colour out of it, orange and blinking when
  nothing went through the relay for a while (`silent` attribute). Hidden
  on a device without them, and on LED groups.
- Placed over the status LED of the device picture (ReefATO+, ReefDose,
  ReefControl, ReefRun, ReefWave, ReefLED), next to the maintenance icons on
  the ReefMat and the ReefControl Power.
- A long press switches the Poseidon mode on or off; a tap opens the new
  `poseidon` dialog: mode, strategy, polling pause, then what the relay sees
  of the device (connection state, last frame from and to the device).
  Works with the device switched off.
- `scripts/check_entities.py` now finds the Poseidon entities of the
  integration (`poseidon_mode`, `poseidon_poll_pause`, `poseidon_strategy`):
  they are built from classes, not entity descriptions, and were missed.

### Wifi dialog: aquarium

- The wifi dialog shows the cloud aquarium of the device (`aquarium`
  sensor of the redsea integration), after the linked account. Skipped
  with an integration that does not provide it.

### Messages: date and history

- The scrolling message and alert banners start with the date and time of
  the message (`timestamp` attribute of the sensors, redsea integration
  with message history).
- A click on the banner text opens the message history of the device
  (new common dialog `messages_history`): messages and alerts, newest first,
  filtered by kind (all / messages / alerts) and period (24 h, 7 days,
  31 days, everything kept), with the HTTP method, path and status of each.
  Opened from the alert banner, it shows the alerts first. The list reloads
  when a new message or alert arrives. Works with the device switched off.

### RSDOSE: dose regulation dialogs

- The head configuration holds the regulation mode (needs the redsea
  integration's dose regulation entities). In assisted mode an "Assisted
  dosing" button opens its dialog (test results chart, record a result,
  proposed dose to apply or dismiss, settings).
- Brine mode: the head is driven by Home Assistant alone with manual doses,
  so its configuration shows the brine (salinity chart, state, alarm,
  planned brine, refractometer check, settings) instead of the schedule.
  The dialog switches as soon as the mode changes.
- Brine mode on the main view: the ring and the middle label show the brine
  dosed today against the brine planned for the day, the bottom label the
  salinity instead of the number of doses, the container its level without
  the days left. The head stays coloured with its schedule off.
- A chart with nothing recorded yet is hidden rather than drawn as a blank
  panel (`hide_empty` option of `history-chart`).
- Dialogs: any item of a dialog's content can take a `disabled_if`; the
  dialog is rebuilt when an item shows or hides. Elements: new
  `remove_if_disabled` option, taking a disabled element out of the layout
  (two elements can then share one place, one at a time).
- "DIY - Brine" supplement, with its own bottle picture: the only supplement
  regulated on the salinity.

### Fish feeder view

- The low reserve warning moves onto the glass of the lid, over the food.
- "Uptime" printed above its display.
- The right face lists the feedings of the day: those gone by struck through,
  the next one in orange, the later ones in green.

### Aquarium view: outlined devices

- Devices tab: a device can be outlined on the picture, instead of or along
  with its thumbnail, with a rectangle, the lasso or a polygon. A tap on the
  zone opens the device. Needs reeftank with `device_id` on hotspots.
- Zones opening a view can be drawn with the rectangle and the lasso too.

### Aquarium view: fish size

- New "Fish size" setting of the aquarium: a ratio over the real size of the
  fish, to fine-tune the render against the picture. Needs reeftank with
  `render.fish_scale`.

### ReefControl: trends and history

- Summary bar: an arrow up, an arrow down or a tilde after the temperature, pH,
  ORP and salinity, from the slope of their last hour.
- A tap on these readings, or on the value of a probe, opens their history over
  the level bands, on 24 hours or 7 days, with a button to the more-info dialog.
  Over 7 days the chart reads the five-minute statistics and marks the days.

### Aquarium editor: water monitoring

- New "Monitoring" tab: the pH, ORP, room CO2 and KH tests entities, the entities telling
  a probe was calibrated, the entities pausing the analysis and the thresholds
  of the alarms, with the entities that suit each field listed first. It also
  shows the status of the monitoring and of its alarms. Needs reeftank
  with the monitoring; saved in `monitoring`.

### Aquarium editor: water volume

- New "Net water volume (L)" field under the dimensions, pre-filled from the
  ReefBeat cloud aquarium (net volume, else gross, converted from gallons).
  Saved as `water_volume_l` (needs reeftank with the water volume); the
  ReefDose dose regulation reads it.

### Aquarium view (new card: `custom:reef-aquarium-card`)

- A picture of the tank with devices and entities placed on it; needs the
  new [ReefTank integration](https://github.com/Elwinmage/ha-reeftank-component).
- Three render levels: `static`, `light` (water tinted by the lamps, with the
  ReefLED beam colour model) and `full` (fish and corals). A card can lower
  the aquarium's level (`render:`), and `prefers-reduced-motion` lowers
  `full` to `light`.
- Fish: sprite atlases, boids-like behaviours per species (shoal, cruiser,
  benthic, hover), night modes (hide behind the decor, hover, rest on the
  bottom), drift with the pumps' flow, rush to the feeding points when the
  aquarium's feeding event fires.
- Fish clips from generated videos: a turn drawn by its clip keeps one way
  all along (played as is or mirrored) and lasts as long as the clip, the
  idle clip plays at its own rate (with hysteresis), ping-pong clips, the
  frame scaled by `length_frac`, and a 0.15 s cross-fade when a fish changes
  clip (the new frame stays opaque).
- Depth haze tints far fish instead of making them see-through.
- Species catalog downloaded by the integration: the editor shows a
  thumbnail for every species (in the inventory and in a searchable species
  picker), says why the catalog is empty (downloading, or no access to
  GitHub), and the card and the editor reload the catalog when a release is
  installed. A species missing from the catalog swims as a generic fish.
- No tilt jump at the end of a turn clip: the pitch follows the way the fish
  looks on screen all through the turn.
- New ids always start with a letter: an all-digit id was an integer key,
  which JavaScript orders first (views could change order).
- Corals: recoloured from an indexed palette (shade + mask atlases),
  opening and closing with the light, fluorescent colours glowing under
  actinic light.
- Decor cut out of the photo at three depths: fish swim behind it.
- Clickable zones switching between views; a tap on a device opens its view
  of the card (or its Home Assistant page).
- Full-screen scene editor (a modal of its own, usable from the card
  editor dialog): picture upload, water outline (4 corners),
  decor (polygon, lasso), clickable zones, device tree by floor and area
  like the automation target picker (the aquarium's area first, a switch
  shows every area) with drag and drop, lamps and flow,
  livestock inventory and corals, feeding sources, undo.
- `scripts/check_translations.py` knows the dynamic keys of the view.

# v1.0.0

## MODIFICATIONS

### Energy backup (reefbeatEnergyBackup)

- New view for the [reefbeatEnergyBackup](https://github.com/Elwinmage/reefbeatEnergyBackup)
  service: its device is detected among the MQTT devices through the
  `model_id` it publishes, and offered in the device selector like any
  other device.
- The view draws the power flows (mains, battery, aquarium and up to four
  pumps) with [Power Flow Card Plus](https://github.com/flixlix/power-flow-card-plus),
  which it embeds and configures by itself: sensors are found by their
  `reef_role` (or by their entity id on a service that does not publish it
  yet), pumps among the ReefWave, ReefRun and Aqua Medic devices. No
  template sensor nor `config-template-card` is needed.
- When Power Flow Card Plus is not installed, the view shows a link opening
  it in HACS instead, and draws the flows as soon as the card is loaded.
- Pumps shown by default: the ones the service drives, read from the
  `controllers` attribute of its pump intensity sensor, so a pump added or
  removed on the service side follows. A service that does not publish the
  list gets the first pumps that still report a speed: a device left in
  Home Assistant after its hardware died no longer takes a slot.
- The channel of a ReefRun nothing is plugged on (`missing_pump`, or a
  type still `unknown`) is left out of the flow.
- The card editor picks the pumps shown in the flow (`pumps`, four at most).
- `KNOWN_DEVICE_DOMAINS` gains `model_ids`, for a domain shared with
  unrelated devices (`mqtt`).

### Configuration survives a device rename

- The options of a device are stored under its stable identifier (the id
  its integration registers it with: the hardware id for Red Sea) instead
  of its display name: `conf.<model>.devices.<id>`, with the name kept as a
  `name` label. Renaming a device in Home Assistant no longer drops its
  options, its ReefDose head colours or its ReefControl-Power socket links.
- The `device` option of the card holds the same identifier when picked
  from the editor.
- Existing configurations keep working: options stored under a device name
  are still read, and are moved to the identifier (together with a `device`
  option naming that device) the next time the device is changed from the
  editor.
- The device filter of the maintenance overview stores Home Assistant
  device ids; names already in a configuration keep matching.

### Maintenance shortcut

- Every device view carries a `mdi:wrench-clock` icon opening the
  maintenance tasks of that device and its sub-devices. It turns orange when
  a task is due soon, red and blinking when one is overdue, and hides on a
  device without any task.

### AQUA MEDIC (views)

- New views for the pumps of ha-aquamedic-component, replacing the
  "development planned" banner: DC Runner return pump, DC Skimmer and
  SmartDrift / EcoDrift. They share one base (`AMDevice`) and one set of
  elements (`am.common.mapping.ts`):
  - top band: power, feeding pause, timer, 0-10V control, settings dialog; a
    SmartDrift adds the pulse / tide switch and its wave mode;
  - a blinking line naming the faults the pump raises (`aquamedic-faults`);
  - the speed as a ring on the picture and a slider under it (flow and wave
    frequency on a SmartDrift), hidden while the pump is driven by its 0-10V
    input;
  - the time-slot program (`aquamedic-schedule`): one block per slot, speed
    as height, feeding pauses dashed, stops on the base line, a cursor on the
    current time, dimmed while the timer is off.
- Program editor (click on the program, or hold the timer icon): one row per
  slot (start, end, mode, value, plus frequency and tide on a SmartDrift),
  add / remove, Save / Cancel. Saving calls `aquamedic.set_schedule`. The
  editor refuses what the pump would: overlaps, slots crossing midnight, a
  DC Runner slot under 30 %, a feeding pause outside 1-60 minutes.
- Each view is laid out on its own picture (`PICTURE` and `LAYOUT` of its
  mapping): icons over the motor of the DC Runner and the ring on its
  housing; controls beside the tall DC Skimmer; on the SmartDrift the flow is
  a ring fitted on the front cap, an ellipse like the ReefWave end cap, the
  figure in its centre (`aquamedic-cap-ring`).
- DC Skimmer activity, as on the ReefRun skimmer: the foaming picture
  (`am-dcskimmer-on.png`) while the pump runs, the idle one when it is off or
  held by the feeding pause; translucent bands rise in the reaction chamber,
  faster with the motor speed, and bubbles pop in the collection cup. No
  full-cup state: the Aqua Medic firmware does not detect it.
- Water streams while a pump runs (`aquamedic-flow`): four wavy jets fanning
  out of the front of the SmartDrift, swelling at the pace of the wave
  frequency (steady in constant flow mode); on the DC Runner, water drawn
  into the inlet and pushed up out of the outlet. The dashes travel faster
  with the speed, and nothing is drawn when the pump is off, held by the
  feeding pause or at 0 %. The DC Runner picture moved to make room for
  them on its left and over it.
- A device shown through the role picker (delegate) now follows the state
  updates; it used to freeze on the values it had when the role was picked.
- The legacy DC Runner firmware (speed named `flow`, no timer) uses the same
  views: its speed is aliased and the elements it lacks are hidden.
- `check_entities.py` now covers ha-aquamedic-component: a second extractor
  follows the product key tests of its platforms, and the three views are
  checked like the Red Sea ones (`--device=smartdrift|dcrunner|dcskimmer`).
- A DC Runner or DC Skimmer disabled in Home Assistant now shows the
  "disabled" banner over its own greyed picture, instead of the pump role
  picker: a disabled device has no entity left, so the role is read back
  from the `model_id` ha-aquamedic-component records in the device registry
  (needs the matching version of the integration). When the registry holds
  no role either, the banner is drawn over both pictures, side by side.

### RSWAVE (view, in progress)

- New ReefWave view (RSWAVE25 and RSWAVE45), on the pump picture:
  - messages on top (`last_message`, `last_alert_message`);
  - on the mounting clips: on/off, maintenance, settings dialog, Wi-Fi;
  - on the LED strip: the mode, in light white (no background; a click
    opens its more-info), and the name of the pump under it;
  - on the end cap: the speed as a ring fitted on the cap (tilted ellipse,
    bright red, `rswave-speed`): the forward intensity of the current wave,
    of the preview settings while previewing, 0 when the pump does not run
    (off, feeding, maintenance, no wave); arrows inside give the direction
    (→ forward, ← reverse, both for alternate); a click opens this pump's
    settings in the current wave (direction, forward / reverse intensities),
    the other pumps of the group left as they are, as in the app;
  - between the flow and the program: the pumps of the group in a row over
    the whole width, thumbnail and name under it, the pump itself circled;
    a tap shows the card of another (`rswave-linked`, `linked_waves`
    sensor), as for the ReefLEDs; thumbnails fill the height of the row;
  - under the pump: a flow animated at that speed, leftwards, rightwards or
    back and forth with the direction (`rswave-flow`);
  - the day program (`rswave-schedule`): forward intensity above the middle
    line, reverse under it, one colour per wave type, the legend of the
    types (pictogram + name) under the graph, a cursor on the current time.
- Program editor (click on the program): graph of the draft, one row per
  slot (start, end, wave picked in the library, type, direction, this
  pump's intensities), add / remove slots, Save / Cancel. The program is
  written to the whole group (each pump with its own intensities); a pump of
  the group not available locks the save, as the ReefBeat app does. Under
  the group note: a Group / Ungroup button, depending on the pump's state
  (`redsea.wave_group_set`), and for a group the order of its pumps, changed
  by drag and drop or with the ‹ › arrows (`redsea.wave_group_order`). Without
  a cloud account, only the waves of the current program are offered and the
  program is written to the pump itself. The table is shown whole (the panel
  scrolls when taller than the screen). Under it, the wave zone: the
  library embedded on the wave of the current slot; the pencil of a row, or
  picking a wave, shows that wave.
- Wave library (icon over the program): the aquarium's waves with the pumps
  using them; type picked from the app's pictograms, times (min), pulse
  duration (s), steps, this pump's intensities and sync; update a user wave,
  create a new one (name asked), delete an unused user wave. Red Sea waves
  can only be copied. Preview on this pump: direction and duration (1 to 10
  min), Preview / Stop. Opened from the "Waves" button over the program.
- Wave type pictograms (MDI format), shared with the integration's
  `redsea:wave-*` icons, in the legend, the tables and the type picker.
- Settings dialog: current wave, `shortcut_off_delay`, grouped with the
  aquarium (`switch.wave_grouped`), preview settings and
  buttons, device actions. Keys shared by a sensor and a number (current vs
  preview wave) are always named with their domain.
- The device box takes the ratio of the picture (688×800).
- Needs ha-reefbeat-component exposing the day program (`schedule`
  attribute of the `wave_type` sensor) and the `redsea.wave_*` services.

### SLIDER

- The slider is optimistic: on release the thumb stays on the new value
  until the entity reports it (at most 5 s), instead of jumping back to the
  old value while the command travels.

### PLACE SEARCH

- New `rs-place-search`: a place searched by its name ("Maldives",
  "Fakarava"…, Open-Meteo geocoding), the map of the GPS weather then goes
  there before the fine pick. In the ReefLED weather settings.

### VIRTUAL LED (groups)

- A virtual LED is now a group, as the "grouped" LEDs of the ReefBeat app:
  a shared value set on one of its lamps (manual channels, kelvin /
  intensity, mode, timer, programs, acclimation, moon phase) is applied to
  every lamp of the group. Per-lamp settings (name, Wi-Fi, cloud,
  firmware, identify, reset...) stay on the lamp.
- ReefLED config dialog: the lamp's sunrise offset
  (`number.sunrise_offset`, staggered sunrise; lamps with `/offset` only,
  not on a virtual LED which sets it on each lamp).
- ReefLED view, staggered sunrise: the sky plays the lamp's program late by
  its offset (sun position, rise and set times, clouds); a "+15 min" badge
  under the rise time (lamps starting late only) opens the offset setting.
  The lamps of a staggered group list their offset under their name
  (`offset` of the `linked_leds` sensor's lamps).
- A group write is refused when a lamp of the group is not loaded or does
  not answer (translated error naming the lamps): nothing is sent, the
  lamps stay in sync, as the app does.
- White/blue cannot be set on a group holding a G2 lamp (translated
  error): use kelvin / intensity.
- Members are kept as an ordered list of config entries
  (`members`); the order is the group order of the app (staggered
  sunrise, coming next). Options flow: choose the LEDs (a LED belongs to
  one group at most), then their order.
- Config entry 1.2: the legacy `linked` mapping is migrated.
- Members announce themselves on load/unload (dispatcher signals): a lamp
  reloaded on its own is no longer driven through a stale coordinator.
- Staggered sunrise, as the app: switch `staggered_sunrise` and number
  `staggered_delay` (1-15 min, 10 by default) on the virtual LED; each lamp
  starts its day `delay x position` minutes later (`POST /offset`, which
  replaces the value). Written again when the members or their order
  change, once all the lamps are there; a lamp leaving the group gets 0.
  Kept in a per-group store (`redsea.group.<entry_id>`).
- New number `sunrise_offset` (minutes) on each ReefLED answering
  `/offset` (probed at startup).
- Weather program: the lamps of a group share the group's one. Turned on
  or set on any lamp of the group, it is on and set for all of them, and
  each lamp gets its own weather week; the nightly run is done once, by
  the group.
- What blocks a group write, as the app: a lamp not loaded, not answering,
  or in a mode the group cannot drive (off, or held by a shortcut); a lamp
  out of service in the app is left out of the writes, the checks and the
  staggered sunrise.
- Round trip with the ReefBeat cloud (lamps of one model, one aquarium,
  one account): the group, its order and its staggered sunrise are written
  (`POST /device/manage`, `PUT /aquarium/<uid>/group/<model>`, the offsets
  by `PUT /device/<hwid>`) or taken from the app, whichever changed since
  they were last in sync; both changed is a conflict.
- Repairs: no cloud account for a group the app could hold (add it, or
  keep the group local); a group of several models whose lamps are still
  grouped in the app (ungroup them there); a conflict (keep Home
  Assistant's group or the app's).
- Each lamp of a group has the `linked_leds` sensor too (its group's lamps,
  in order), for the card.
- A new virtual LED starts with the lamps the ReefBeat app groups (options
  flow, in the app's order); at its first synchronization the app's order
  and staggered sunrise are taken. The cloud group of a model is named in
  lower case, as the app does ("rsled160").

### REEFLED weather program

- The requests written to a lamp are paced (2 s, `WRITE_DELAY_S`): a
  ReefLED answers late, or not at all, to a command sent too soon. The
  progress of a week being written is on `weather_program` (`writing`:
  `{done, total}` days).
- Colours chosen by the user for the weather days (setting `colors`,
  `{weekday: [{at, k}]}`, `at` from the rise 0 to the set 1): they replace
  the colours of the lamp's own program (a G1 converts them with its own
  table).

### RSPOWER

- Calibration against a reference temperature (number
  `temperature_calibration`) replaces the `temperature_offset` number, as
  on the RSCONTROL probes (see there). `temperature_offset` is purged from
  the registry.
- Optimistic updates for installing or removing the local temperature
  probe and unpairing the hub (see RSCONTROL).
- `power_temperature` carries `ranges` (`[acceptable_low, desired_low,
desired_high, acceptable_high]`, from `/temperature/config`) and `level`
  (from `/dashboard.temperature.level`), as the hub probes do, so a card
  draws its level the same way.

### RSCONTROL

- New service `redsea.probe_calibration` to calibrate a pH or EC probe
  point by point, one step per call, as the ReefBeat app drives the hub
  (from its code, not captured yet): `enter`
  (`POST /probe/calibration-enter {"time"}`), `point`
  (`POST /probe/calibration-point-start {"point": LOW|MID|HIGH,
"solution_value", "solution_rated_temp"}`, the temperature for pH only),
  `status` (`GET /probe/calibration-status`, returned to poll:
  `calibration_status`, `time_left`, `stability_progress`) and `exit`
  (`POST /probe/calibration-exit`, then the hub is read back). Addressed by
  config entry like `redsea.request`.
- Calibration of the embedded temperature of pH, EC and ATO probes
  (number `probe_temp_calibration`, °C), the same way: it goes through
  `/probe/offset?type=<ph|ec|ato>&uid=…`, captured on pH and EC (adds too,
  and moves `temp_value`). Its date is not the probe's calibration date.
- Calibration against a reference value replaces the offset numbers:
  `probe_orp_calibration` (mV) and `probe_temperature_calibration` (°C) per
  probe show its reading; with the probe in a solution or water of known
  value, setting the number to that value reads the probe again and moves
  its offset by `reference - reading`, as the ReefBeat app's ORP validation
  does, so the probe then reads the reference. The `probe_offset` numbers
  are removed, and purged from the registry.
- `/probe/config` is read again when a probe appears or its
  `last_installation_date` changes. Reinstalling a probe resets its settings
  on the hub (an ORP probe goes back to `[100, 200, 400, 480]`); installed
  from the ReefBeat app, the integration kept the old ranges while the hub
  judged the level against the new ones (a card's bar and dot disagreed).
- ORP probes get the date of their last validation (sensor
  `probe_last_adjustment`), read from `GET /probe/offset?type=orp&uid=…`
  (`{"offset", "last_adjustment_date"}`).
- `POST /probe/offset` _adds_ the posted value to the current offset
  (captured on an ORP probe: 1 + 35 = 36, 36 + 20 = 56, 56 - 55 = 1) and
  the readings include it. Every offset write posts the correction only,
  reads the offset back, and posts the full offset if a hub replaced it
  instead (not captured yet for a temperature probe).
- Calibration reminders are dated by the hub: a pH or EC probe calibrated
  from the ReefBeat app (`/dashboard.probes[].last_adjustment_date`) or an
  ORP probe validated (`/probe/offset` `last_adjustment_date`) marks its
  calibration task done at that date. The task only moves forward, so a
  later press of its button is kept.
- Probe calibration reminders follow Red Sea's official intervals: pH every
  3 months (was monthly; its interval is now set in months, number
  `maint_control_probe_calibration_ph_interval_months` replaces
  `..._interval_weeks`), ORP every 6 months (was 2) and a new salinity (EC)
  calibration task every 2 months (button, interval and notification switch
  per EC probe). Temperature probes still get no calibration reminder.
  Only the defaults change: an interval already set by the user is kept,
  so a pH or ORP interval chosen under the old ranges should be set again.
- Removed the per-port ATO entities, which could never work on the hub:
  buttons `ato_manual_pump`, `ato_stop`, `ato_resume`, number
  `ato_volume_left`, switch `ato_auto_fill`, binary sensors
  `port_check_sensor`, `port_is_advancing`, `port_is_pump_on`,
  `port_leak_sensor` and sensors `port_last_fill_date`,
  `port_last_pump_on_cause`, `port_today_volume`, `port_leak_status`. They
  were built for a port of type `ato` and read RSATO+ fields the hub's
  `/dashboard.ports` never carries, and wrote to `/ato/…` endpoints it does
  not have: a port driven by an ATO probe stays of type `other`. Their
  API helpers and translations are gone with them.
- Leak probes tell where the water comes from. `/dashboard` only has the
  boolean `detected`; the origin is in the probe's own reading
  (`GET /probe?type=leak&uid=…` → `leak_status`: `dry`,
  `aquarium_water_leak` or `rodi_water_leak`, and `ec`, the conductivity it
  measured), as the ReefBeat app models it (ControlLeakStatus). Each leak
  probe gets a `probe_leak_status` sensor (dry / aquarium water / RO/DI
  water) and a `probe_leak_conductivity` diagnostic sensor. A probe is read
  on its own as soon as it turns wet, once per leak; its "read value"
  button reads it too.
- Fix: reading a leak probe on demand ignored a wet answer: only `dry`,
  `wet`, `leak` and `detected` were understood, not the firmware's
  `aquarium_water_leak` / `rodi_water_leak`.
- Fix: a leak probe added from Home Assistant stayed in `status: setup` —
  not shown by the app, reporting nothing. Its install now follows the
  app's sequence: `POST /probe/install`, `GET /probe/info`, `POST
/ble/off`, then `PUT /leak/config` (buzzer, leak detector, notification
  on, emergency shutdown off) and `PUT /probe/config` with its name
  (`Leak <uid digits>`, as the app names it). Every probe type now reads
  `/probe/info` after its install, as the app does.
- Optimistic updates: an accepted write is shown at once, before the
  settle delay and read-back that follow it; the read-back corrects it if
  the device did not apply it. Covers the 12V ports as the card writes them
  through `redsea.request` (mode, name and power in `/ports/config`, probe
  rule in `/ports/subscribe`, install, uninstall), the port uninstall
  button, and pairing / unpairing the power center — both ends at once when
  the power center is set up too (pairing only when a single free power
  center makes it certain which one).
- A failed GET no longer dumps the whole cached device data into the debug
  log: only the URL, status and reason are logged.
- Fix: leak probe sensors were removed at every start-up ("Removing orphaned
  probe entity …_leak"). Their unique_id lacked the probe type
  (`probe_{uid}_detected`), so the orphan purge did not recognise them as
  belonging to a current probe. They are now keyed
  `probe_leak_{uid}\_detected`; an existing entry is migrated before the
  platforms load, so the entity_id and its history are kept.
- Every ReefSense probe entity (sensors and the leak `binary_sensor`) now
  carries `probe_uid`, `probe_type` and `probe_index` state attributes. All
  probes of a type share the same translation keys, so these attributes are
  the only way for a card to group a hub's entities per probe;
  `probe_index` is the probe's position in `/dashboard.probes`.
- The measurement sensors (main value and embedded temperature) also carry a
  `ranges` attribute, `[acceptable_low, desired_low, desired_high,
acceptable_high]`, read from `/probe/config` (`temp.ranges` for the
  temperature).
- Every per-port entity of the 12V ports (sensors and ATO binary sensors)
  carries a `port` attribute (0-based), for the same reason.
- Every entity of a 12V port (switch, name, ATO buttons and numbers
  included) now carries the `port` attribute, not only the sensors: both
  ports share their translation keys, so it is what tells a card which port
  an entity drives. The keys themselves are unchanged.
- The `port_N_mode` sensor carries what a card needs to edit the port, as
  `socket_N_mode` does on a power center: `config` (the whole
  `/ports/config` entry, `power_on_percent` included), `schedule` and
  `sensor_config` (the hub's probe rule for the port, from the `internal`
  part of `/subscription-info`, else the `sensor` field of the port entry
  when it names a probe — the app's own `{default_state, app_cache}` there
  is not a rule),
  with `sensor_source: control`.
- A port's schedule is read back from `GET /port/<n>/schedule`, only while
  the port is in `schedule` mode (from `/dashboard` on polls, from
  `/ports/config` after a config refresh): an uninstalled port answers 503
  and a port on, off or probe-driven does not use it. The source is
  registered when the port switches to schedule, fetched at once, and
  dropped when it leaves that mode.
- The probe settings (range bounds, EC unit, temperature offset, buzzer /
  notify / enabled / maintenance switches, "read now" button) carry
  `probe_uid` and `probe_type` too, so a card can open the settings of one
  probe. They carry no `probe_index`: these attributes are set once at
  setup, and only the measurement sensors track the live position.

### RSATO

- New `buzzer_enabled` switch on the RSATO+: enables/disables the leak alarm
  buzzer. Reverse-engineered from the Red Sea Android app
  (`ATODevice$Keys$Configuration$Buzzer`), pushed as
  `{"buzzer": {"enabled": <bool>}}` on a PUT to `/configuration`. The key is
  omitted from the payload when the device has not reported it, since the
  firmware merges partial configurations.
- The switch replaces the read-only `binary_sensor.buzzer_enabled`, which
  reported the same firmware setting from `/dashboard`. **Breaking**: that
  entity is gone; use the switch, which now reads from `/dashboard` too and
  so keeps following changes made in the Red Sea app.
- Same treatment for the leak probe's arming flag: the read-only
  `binary_sensor.enabled` becomes a switch (`leak.sensor_enabled` on
  `/configuration`, read back from `/dashboard.leak_sensor.enabled`).
  **Breaking**: the binary_sensor is gone, the switch keeps its
  `enabled` translation key and label.

### BUTTONS

- Every generic button now reads the device back after its action, as the
  dose, run and wave button entities already did. **Fixes** the ATO fill and
  stop-fill buttons leaving `is_pump_on` stale until the next scan interval.
- New `optimistic` field on `ReefBeatButtonEntityDescription`: values written
  into the cache as soon as the command is accepted, so entities move on the
  press instead of on the read-back a couple of seconds later. Used by the
  ATO fill and stop-fill buttons for `is_pump_on`; the refresh that follows
  replaces the guess with what the device reports.

### ALL DEVICES

- New `fetch_data` button on every device, next to `fetch_config`. It forces
  an immediate read of the polled "data" sources instead of waiting for the
  scan interval, where `fetch_config` only covers sources typed "config".
  Offered whatever `live_config_update` is set to, since data sources are
  polled either way.

### RSATO polling

- `/configuration` is now a polled "data" source instead of an on-demand
  "config" one. It carries `auto_fill`, which the device does not report on
  `/dashboard`, so the switch used to stay stale until someone pressed
  `fetch_config`. Costs one extra GET per cycle on the LAN; `fetch_config`
  no longer covers this source, since that button only refreshes sources
  typed "config".

### SWITCH

- New `push_source` field on `ReefBeatSwitchEntityDescription`, for a setting
  read at one endpoint and written at another. Defaults to the source named
  in `value_name`, so every existing switch is unchanged.

### CONST

- New `ATO_BUZZER_ENABLED_INTERNAL_NAME`.

### TRANSLATIONS

- New `entity.switch.buzzer_enabled` key in the 8 locales and `strings.json`;
  `entity.binary_sensor.buzzer_enabled` removed with its entity.

## FIXES

### RSWAVE

- `redsea-rswave25` and `redsea-rswave45` were registered with each other's
  class.

### RSCONTROL probes

- The probe-scoped maintenance tasks were built by `button.py` and
  `switch.py` as a single device-level entity, without the `{probe}`
  translation placeholder their names require, which HA reported as a
  name/placeholder mismatch. They now fan out per ReefSense probe through
  `iter_maintenance_probes()`, as `number.py` already did.

### ENUM sensors

- An ENUM sensor whose device reported a value outside its `options` raised
  `ValueError` on every state write, killing the entity and every other
  listener of the same coordinator. Seen on `port_N_last_pump_on_cause`,
  which an RSCONTROLPRO ATO port reports as `unknown` -- a reserved HA state
  that can never be an option. Unlisted values are now reported as unknown.

# ha-reefbeat-component v2.3.0

## NEW DEVICES

Adds read-only support for the new ReefControl family:

- **RSPOWER6 / RSPOWER8** — ReefControl Power smart center (6 or 8 AC sockets).
  Exposes per-socket name, mode, state and consumption, plus battery level,
  temperature and pairing status to the ReefControl hub.
- **RSCONTROLPRO / RSCONTROLLITE** — ReefControl hub for ReefSense probes.
  Exposes per-port (12V DC) name, mode, state, type and consumption, plus
  cable-connected, leak-detector, buzzer status and pairing status to the
  ReefControl Power center. Pro has 2 ports, Lite has 1.

Write endpoints (per-socket on/off, mode change, probe calibration) are **not
yet reverse-engineered** — only monitoring is available at this stage. Sniffs
of real device traffic are welcome to unlock write support in a later release.

## MODIFICATIONS

### CONST

- New `HW_POWER_IDS`, `HW_CONTROL_IDS`, `HW_POWER_SOCKET_COUNT`,
  `HW_CONTROL_PORT_COUNT`, `POWER_SCAN_INTERVAL`, `CONTROL_SCAN_INTERVAL`.
- `HW_DEVICES_IDS` extended so LAN auto-detection picks up the new models.

### API

- New `ReefPowerAPI` and `ReefControlAPI` classes (both register
  `/configuration` as a config source).

### COORDINATORS

- New `ReefPowerCoordinator` (with `socket_count` derived from hw_model)
  and `ReefControlCoordinator` (with `port_count`: 1 for Lite, 2 for Pro).
- `get_model_type()` maps to `reef-power` / `reef-control` for firmware URL
  resolution against the cloud.

### PLATFORMS

- `sensor.py`: new `POWER_SENSORS` and `CONTROL_SENSORS` static descriptions,
  plus dynamic per-socket / per-port sensors.
- `binary_sensor.py`: new `POWER_SENSORS` and `CONTROL_SENSORS` for internet,
  pairing, cable, buzzer, leak-detector and per-socket enabled flags.

### TRANSLATIONS

- New keys in `en.json` and `fr.json` for the new sensors and binary sensors.

# ha-reefbeat-component v2.0.1

CLOUD: Correct #63 - Cant log to redsea account

# ha-reefbeat-component v2.0.0

> [!CAUTION]
> CLOUD, RSDOSE and RSRUN users: you have do delete and recreate your devices.

## GENERAL

### Compatibility with the new ha-reef-card

<img src="doc/img/rsdose/rsdose4_ex1.png" />

Follow this link to install it:

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Elwinmage&repository=ha-reef-card&category=plugin)

### Big code refactoring thanks to @roblandry

Because the device id creation changed to be compliant with HA standards, RSDOSE and RSRUN users will see double sub-device with half empty. Remove your device and recreate it.

### New icons for your HomeAssistant

<img src="https://raw.githubusercontent.com/Elwinmage/ha-reefbeat-component/refs/heads/main/doc/img/icons_feeding_maintenance.png"/>
<img src="https://raw.githubusercontent.com/Elwinmage/ha-reefbeat-component/refs/heads/main/doc/img/icons_devices.png"/>

## MODIFICATIONS

### ALL

- Use strandard HA translations method for all devices and entities.
- Add check_translation utility
- Add de, es, it ,pl and pt languge support.

### CLOUD

- Add schortcut support.
- Correct scan_interval.

### RSATO

- Remove ato_mode.

### RSDOSE

- Correct supplement is_name_editable for specific supplement
- Add support of supplement display_name modification
- Add size for supplements

### RSLED

- Remove death code.

### RSMAT

- Correct #60. Since firmware update schedule time is in seconds and not more in minutes.

### RSWAVE

- Correct load preview.

### Icons

- Add personnal icons for redsea domain.
