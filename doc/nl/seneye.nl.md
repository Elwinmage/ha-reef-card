[← Terug naar de hoofdpagina](README.nl.md)

# Seneye-monitors

De kaart tekent de Seneye-monitors Reef, Home en Pond zoals ze zijn, met de pictogrammen op de voorkant tot leven gewekt: elk krijgt de kleur van zijn meting, en een klein pijltje ernaast geeft de trend die Seneye meet (stijgend ↗, dalend ↘, stabiel ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Wat er nodig is

| Integratie                                                                  | Rol                                                                                                                                            |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Leest de monitors uit de Seneye-cloud (één apparaat per bak): metingen, meetkaart, verbinding, onderhoud                                       |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Optioneel: slaat de NH3, NH4 en O2 van de monitor op als waterwaarden van het aquarium waarin hij geplaatst is, naast je tests (zie hieronder) |

De seneye-integratie wordt gebruikt zoals ze is. Ze geeft haar entiteiten geen vertaalsleutel: de kaart vindt ze aan de namen die de integratie ze geeft (`sensor.<bak>_ammonia_nh3`...) en, voor een hernoemde entiteit, aan wat die over zichzelf zegt (apparaatklasse, naam). `scripts/check_third_party.py` controleert die namen bij elke commit en elke week tegen de integratie.

De monitor wordt herkend aan zijn domein (`seneye`); zijn model (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) geeft de weergave haar naam.

## De weergave

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Voeding en cloud

- **⏻**: groen zolang de monitor verbonden is, rood wanneer Seneye hem als verbroken meldt.
- **Wifi**: groen zolang de metingen vers zijn, oranje (met een „!”) wanneer de laatste ouder is dan twee uur, rood en doorgestreept bij een verbroken verbinding.

### 2. Temperatuur, NH3 en pH

Elke wijzerplaat krijgt de kleur van zijn meting:

| Kleur  | Betekenis                                                                               |
| ------ | --------------------------------------------------------------------------------------- |
| Groen  | Binnen het referentiebereik van de parameter                                            |
| Oranje | Buiten het bereik, nog binnen de aanvaardbare zone                                      |
| Rood   | Voorbij de aanvaardbare zone (de wijzerplaat knippert)                                  |
| Grijs  | Geen waarde: geen meetkaart, verlopen of verkeerde meetkaart, buiten het water, offline |

De bereiken zijn die van de waterwaarden van de [ReefTech-catalogus](https://github.com/Elwinmage/reeftech-catalog), dezelfde als bij de [parameterkaart](alarms-parameters.nl.md): NH3 boven 0,02 ppm valt in elk water buiten het bereik. De bereiken voor temperatuur en pH zijn die van een rifaquarium, dus een Seneye Home of Pond leest voor die twee de waarschuwing die Seneye zelf met elke meting meestuurt (rood als er een is). Je eigen bereiken kun je in de opties instellen (zie hieronder).

Het pijltje naast een wijzerplaat is de trend die Seneye over zijn laatste metingen berekent. Tik op een wijzerplaat voor de geschiedenis.

### 3. Meetkaart

De ring loopt leeg naarmate de meetkaart ouder wordt (volle ring: 30 dagen): oranje in de laatste 7 dagen, rood en knipperend zodra ze verlopen is, of wanneer de monitor een verkeerde meetkaart leest.

### 4. Buiten het water, onderhoud

- **Buiten het water**: de monitor kleurt blauw en een doorgestreepte druppel knippert op de voorkant.
- **Onderhoud** (waarschuwingen opgeschort op seneye.me): de wijzerplaten vervagen, met een moersleutel.

### 5. Naast de monitor

De metingen zonder plaats op de voorkant, als het model ze heeft (Reef): NH4 en O2 (met het bolletje van hun bereik), PAR, lux, kleurtemperatuur en licht, elk met zijn trend; en de resterende dagen van de meetkaart. De toestand van de monitor verschijnt als labels naast zijn naam (verbroken, verouderde metingen, buiten het water, verkeerde of verlopen meetkaart, onderhoud).

**Lichtspectrum**: de aandelen rood, groen en blauw, met PAR of Lux als titel naargelang de widget van seneye.me waar ze vandaan komen (een Home of Pond heeft alleen Lux). Deze drie percentages zijn alles wat Seneye geeft: er wordt geen golflengte gemeten. Ze zitten niet in de officiële API: de integratie leest ze van de website seneye.me, hoogstens elke 30 minuten (optie _Light spectrum_), en ze verdwijnen van de kaart als er geen recente waarde is.

Met `spectrum_style: curve` het _ruwe_ spectrum: een curve door de drie waarden. **Dit zijn de ruwe gegevens van de 3-kleurensensor, alles wat van seneye.me te lezen is**: de correctie die Seneye op de eigen grafieken toepast, zit er niet in, dus de curve wijkt af van die op seneye.me. Alleen de drie punten zijn gegevens; de vorm ertussen en hun golflengten (465, 545 en 620 nm) zijn een tekenafspraak. Ontbreekt een kleur, dan worden de balken getoond.

## Opties

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Optie            | Waarden                                         | Effect                                                                                                                                                                                                                            |
| ---------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (standaard), `gauges`                   | `rings`: het pictogram in een ring van zijn kleur, met de waarde links ervan. `gauges`: elke wijzerplaat is een meter van het bereik, met de waarde in het midden en een naald waar ze staat                                      |
| `side_style`     | `list` (standaard), `gauges`                    | Uiterlijk van de metingen naast de monitor                                                                                                                                                                                        |
| `readings`       | lijst van metingen                              | De te tonen metingen, in volgorde: de eerste vier die de monitor heeft staan erop, de andere ernaast; weggelaten metingen zijn verborgen. Uit `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light`   |
| `show_icons`     | ja (standaard), `false`                         | De pictogrammen en symbolen (thermometer, NH3, pH, slide...), op de monitor en ernaast. Zonder staat de waarde in de ring                                                                                                         |
| `show_units`     | ja (standaard), `false`                         | De eenheden (°C, ppm, pH...), op de monitor en ernaast                                                                                                                                                                            |
| `show_spectrum`  | ja (standaard), `false`                         | De aandelen rood, groen en blauw van het licht naast de monitor, als de integratie ze heeft                                                                                                                                       |
| `spectrum_style` | `bars` (balken, standaard), `curve` (curve)     | Weergave van het lichtspectrum                                                                                                                                                                                                    |
| `water`          | automatisch (standaard), `marine`, `freshwater` | Water waarvoor de standaardbereiken gelden. Automatisch: het water van het ReefTank-aquarium waarin de monitor is geplaatst, anders rif voor een Seneye Reef; een Home of Pond in onbekend water leest de waarschuwing van Seneye |
| `ranges`         | `{meting: [min, laag, hoog, max]}`              | Je eigen bereiken, voor `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: aanvaardbare zone, laag/hoog: referentiebereik)                                                                                           |

`par` en `lux` hebben geen gebruikelijke grenzen: zonder `ranges` is hun meter een neutrale boog. Geef ze 0 als minimum, anders zijn ze elke nacht rood.

Het uiterlijk kies je in de kaarteditor (_Wijzerplaten_). In YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <apparaat-id>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Waterwaarden (ReefTank)

Plaats de monitor op een weergave van je aquarium (aquariumeditor): ReefTank koppelt dan zijn NH3, NH4 en O2 aan de waterwaarden van dat aquarium. Elke parameter toont de recentste van je laatste test en de meting van de monitor, zodat de parameterkaart, de alarmen en de geschiedenis de Seneye volgen zonder een test in te voeren. Zijn pH kan als pH-sonde aan de bewaking van het aquarium worden gegeven.

## Simulator

De [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) biedt een Seneye-account met een Reef- en een Home-monitor, en kan een ammoniakpiek, een verlopen meetkaart, een verbroken verbinding of een monitor buiten het water afspelen.
