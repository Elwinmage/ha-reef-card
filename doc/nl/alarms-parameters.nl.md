[← Terug naar de hoofdpagina](README.nl.md)

# Gemeenschappelijk alarm en waterparameters

Bij de Reef Card horen twee kleine kaarten. Er hoeft geen apparaat voor gekozen te worden.

## Gemeenschappelijk alarm (`custom:reef-alarms-card`)

Eén indicator voor alle alarmen van het rif: groen met **OK** zolang er niets aan de hand is, rood met het aantal alarmen zodra er een actief is. Een tik toont de lopende alarmen, met hun apparaat en sinds wanneer; een tik op een alarm opent zijn entiteit.

Een alarm is een binaire sensor van een rifintegratie (redsea, aquamedic, reeftank, reef_maintenance) waarvan de apparaatklasse op een probleem wijst (problem, safety, moisture voor een lek, battery voor een lege batterij…) en die aan staat.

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

In een [aquariumweergave](aquarium.nl.md) voegt de scène-editor het toe met **+ Common alarm** (tabblad Devices): een markering die u overal op de foto kunt plaatsen (vereist reeftank met de rol `alarms`).

## Waterparameters (`custom:reef-parameters-card`)

Eén grafiek per gevolgde parameter (KH, Ca, Mg, Fe…), getekend over de zones groen (gewenst), oranje (aanvaardbaar) en rood (gevaar); de laatste waarde krijgt de kleur van haar zone.

Zonder `parameters` volgt de kaart wat de integraties al bijhouden: eerst de chemiesensoren van de reeftank-integratie — de referentiebron, waarin een met de hand ingevoerde test wordt vastgelegd — en daarna een ReefDose-kop in geassisteerd doseren voor een waarde die reeftank niet dekt. In beide gevallen wordt de grafiek getekend uit de resultaten die de integratie bewaart, en de knop ✎ opent ze om er een op een eerdere datum toe te voegen, te verbeteren of te verwijderen. Elke andere entiteit (een test uit een automatisering, een ICP-resultaat…) wordt uit de recorder getekend.

### Eén aquarium volgen

Met `aquarium` volgt de kaart alleen die bak: de chemiesensoren die ervoor zijn vastgelegd en de ReefDose-koppen die erin geplaatst zijn, nooit die van een andere bak. De visuele editor toont de aquaria en schrijft hun **id**, niet hun naam, zodat het hernoemen van een bak — of een entiteit — niets verandert. De titel draagt dan de naam van het aquarium, tenzij `title` iets anders zegt.

`parameters` wordt dan gelezen als **aanpassingen** op de lijst van het aquarium: een eigen bron, een `name`, `ranges` of `hide: true` om een waarde weg te laten. Een waarde die voor het eerst getest wordt verschijnt vanzelf, en de configuratie bevat alleen wat u hebt veranderd.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Zonder `aquarium` vervangt de lijst de standaardwaarden, zoals altijd, en staan de waarden van alle aquaria door elkaar in dezelfde kaart.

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

`ranges` is optioneel voor `kh ca mg k no2 no3 po4 i fe salinity ph`, die gebruikelijke zones hebben; het attribuut `ranges` van de entiteit gaat voor als die er een heeft.

### Balk of meter, kleuren, water

Deze opties gelden voor de hele kaart en staan allemaal in de visuele editor:

| Optie           | Waarden                                         | Effect                                                                                                                               |
| --------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `display_style` | `bar` (standaard), `gauge`                      | Een balk met een markering, of een wijzerplaat met een naald                                                                         |
| `columns`       | automatisch (standaard), `1` tot `6`            | Tegels naast elkaar, vereenvoudigd als ze smal zijn; op een telefoon zoveel als er passen. Automatisch: twee, één op een telefoon    |
| `water`         | automatisch (standaard), `marine`, `freshwater` | Water waarvoor de standaardgrenzen gelden. Automatisch: het water van het gevolgde aquarium, zonder aquarium rif                     |
| `stats`         | `true` (standaard), `false`                     | Minimum, gemiddelde en maximum over het venster, de uitersten met hun datum                                                          |
| `graph_fill`    | `true` (standaard), `false`                     | Het vlak onder de curven is gearceerd in de kleuren van de zones                                                                     |
| `colors`        | vijf kleuren                                    | Kleuren van de zones: gevaar laag, aanvaardbaar laag, gewenst, aanvaardbaar hoog, gevaar hoog. `null` behoudt de kleur van het thema |

Een parameter kan eigen `ranges` en `colors` hebben: in de editor staat elke kleur tussen de grenzen van haar zone, en ↺ zet de standaardwaarden terug.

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

De curve krijgt voor elk van haar waarden de kleur van de bijbehorende zone, niet die van de laatste waarde.

In zoet water hebben `temperature ph kh no2 no3 po4 o2` eigen gebruikelijke grenzen en behouden `nh3 nh4` de hunne; de andere worden zonder zones getoond tot u ze `ranges` geeft. De standaardgrenzen volgen de eenheid van de sensor (NH4 in ppb of ppm, °C of °F); de `ranges` die u invoert gelden in die eenheid.

`par`, `lux` en `kelvin` (licht) hebben geen gebruikelijke grenzen: ze hangen af van de koralen en van het uur. Geef ze `ranges` om een meter te krijgen.

### Afmetingen (card-mod)

De hoogte van de grafiek en van de balk, en de grootte van de waarde, zijn aan te passen met [card-mod](https://github.com/thomasloven/lovelace-card-mod). Laat `ha-card` aan het begin van elke regel staan: anders winnen de stijlen van de kaart.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* grafiek */
    ha-card .gauge { height: 18px; } /* balk */
    ha-card .value b { font-size: 34px; } /* waarde */
```

### Volgorde van de parameters

In de visuele editor staan de gevolgde waarden bovenaan, in de volgorde van de kaart: versleep ze aan hun greep (of gebruik de knoppen ▲ ▼ als Home Assistant zijn sorteercomponent niet heeft geladen). Bij een aquarium wordt de volgorde als `order` geschreven; niet genoemde waarden komen erna, zodat een waarde die voor het eerst getest wordt toch verschijnt, aan het einde. Zonder aquarium is de volgorde van `parameters` die van de kaart.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

De meter gaat nooit onder nul wanneer alle grenzen van een waarde positief zijn (een concentratie).
