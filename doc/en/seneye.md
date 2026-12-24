[← Back to the main page](../../README.md)

# Seneye monitors

The card draws the Seneye Reef, Home and Pond monitors as they are, with the icons of their face brought to life: each one takes the colour of its reading, and a small arrow beside it gives the trend Seneye measures (rising ↗, falling ↘, steady ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## What is needed

| Integration                                                                 | Role                                                                                                                                       |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Reads the monitors from the Seneye cloud (one device per tank): readings, slide, connection, maintenance                                   |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Optional: files the NH3, NH4 and O2 of the monitor as the water parameters of the aquarium it is placed in, next to your tests (see below) |

The seneye integration is used as it is. It gives its entities no translation key: the card finds them by the names the integration gives them (`sensor.<tank>_ammonia_nh3`...), then, for one you renamed, by what it says of itself (device class, name). `scripts/check_third_party.py` checks those names against the integration at each commit and every week.

The monitor is recognised by its domain (`seneye`); its model (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) names the view.

## The view

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Power and cloud

- **⏻**: green while the monitor is connected, red when Seneye reports it disconnected.
- **Wi-Fi**: green while the readings are fresh, orange (crossed by a "!") when the last one is more than two hours old, red and crossed out when disconnected.

### 2. Temperature, NH3 and pH

Each dial takes the colour of its reading:

| Colour | Meaning                                                               |
| ------ | --------------------------------------------------------------------- |
| Green  | Inside the reference band of the parameter                            |
| Orange | Outside the band, still in the acceptable range                       |
| Red    | Beyond the acceptable range (the dial blinks)                         |
| Grey   | No value: no slide, expired or wrong slide, out of the water, offline |

The bands are those of the water parameters of the [ReefTech catalog](https://github.com/Elwinmage/reeftech-catalog), the same as the [parameters card](alarms-parameters.md): NH3 above 0.02 ppm is out of its band in any water. The temperature and pH bands are reef ones, so a Seneye Home or Pond reads the alert Seneye itself sends with each reading for those two (red when it raises one). Your own bands can be set in the options (see below).

The arrow beside a dial is the trend Seneye computes over its last readings. Tap a dial for its history.

### 3. Slide

The ring empties as the slide gets older (a full ring is 30 days): orange in its last 7 days, red and blinking once expired, or when the monitor reads a wrong slide.

### 4. Out of the water, maintenance

- **Out of the water**: the monitor turns blue and a blinking crossed drop shows on its face.
- **Maintenance** (alerts suspended on seneye.me): the dials dim, with a wrench.

### 5. Beside the monitor

The readings that have no place on the face, when the model has them (Reef): NH4 and O2 (with the dot of their band), PAR, lux, colour temperature and light, each with its trend; and the slide days left. The state of the monitor shows as chips next to its name (disconnected, stale readings, out of the water, wrong or expired slide, maintenance).

**Light spectrum**: the shares of red, green and blue, titled PAR or Lux after the widget of seneye.me they come from (a Home or Pond has Lux only). These three percentages are all Seneye gives: no wavelength is measured. They are not in its official API: the integration reads them from the seneye.me website, at most every 30 minutes (its _Light spectrum_ option), and they disappear from the card when it has no recent value.

With `spectrum_style: curve`, the _raw_ spectrum: a curve through the three values. **These are the raw data of the 3-colour sensor, all that can be read from seneye.me**: the correction Seneye applies to its own graphs is not in them, so the curve differs from the one of seneye.me. Only the three points are data; the shape between them and their wavelengths (465, 545 and 620 nm) are a convention of the drawing. When a colour is missing, the bars are shown instead.

## Options

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Option           | Values                                      | Effect                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `display_style`  | `rings` (default), `gauges`                 | `rings`: the icon in a ring of its colour, the value on its left. `gauges`: each dial is a gauge of the range, the value in the middle and a needle where it stands                                                |
| `side_style`     | `list` (default), `gauges`                  | Look of the readings beside the monitor                                                                                                                                                                            |
| `readings`       | list of readings                            | The readings to show, in order: the first four the monitor has are on it, the others beside it; those left out are hidden. Among `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | yes (default), `false`                      | The icons and symbols (thermometer, NH3, pH, slide...), on the monitor and beside it. Without them, a ring has the value inside                                                                                    |
| `show_units`     | yes (default), `false`                      | The units (°C, ppm, pH...), on the monitor and beside it                                                                                                                                                           |
| `show_spectrum`  | yes (default), `false`                      | The red, green and blue shares of the light beside the monitor, when the integration has them                                                                                                                      |
| `spectrum_style` | `bars` (default), `curve`                   | Look of the light spectrum                                                                                                                                                                                         |
| `water`          | automatic (default), `marine`, `freshwater` | Water the default bands are taken for. Automatic: the water of the ReefTank aquarium the monitor is placed in, else reef for a Seneye Reef; a Home or Pond in an unknown water reads Seneye's own alert            |
| `ranges`         | `{reading: [min, low, high, max]}`          | Your own bands, for `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: acceptable range, low/high: reference band)                                                                                    |

`par` and `lux` have no usual bounds: without `ranges`, their gauge is a plain track. Give them 0 as minimum, or they are red every night.

The look is chosen in the card editor (_Dials_). In YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <device id>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Water parameters (ReefTank)

Place the monitor on a view of your aquarium (aquarium editor): ReefTank then links its NH3, NH4 and O2 to the water parameters of that aquarium. Each parameter shows the newest of your last test and of the monitor's reading, so the parameters card, the alarms and the history follow the Seneye without a test being typed. Its pH can be given to the monitoring of the aquarium as its pH probe.

## Simulator

The [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) serves a Seneye account with a Reef and a Home monitor, and can play an ammonia spike, an expired slide, a disconnection or a monitor out of the water.
