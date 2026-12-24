[← Zurück zur Hauptseite](README.de.md)

# Sammelalarm und Wasserwerte

Mit der Reef Card kommen zwei kleine Karten. Sie brauchen keine Geräteauswahl.

## Sammelalarm (`custom:reef-alarms-card`)

Eine einzige Anzeige für alle Alarme des Riffs: grün mit **OK**, solange nichts anliegt, rot mit der Anzahl der Alarme, sobald einer aktiv ist. Ein Tippen listet die laufenden Alarme mit ihrem Gerät und dem Beginn auf; ein Tippen auf einen Alarm öffnet seine Entität.

Ein Alarm ist ein Binärsensor einer Riff-Integration (redsea, aquamedic, reeftank, reef_maintenance), dessen Geräteklasse ein Problem meldet (problem, safety, moisture bei einem Leck, battery bei schwacher Batterie…) und der eingeschaltet ist.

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

In einer [Aquarienansicht](aquarium.de.md) fügt der Szeneneditor ihn mit **+ Sammelalarm** hinzu (Tab Geräte): eine Markierung, die Sie an beliebiger Stelle auf dem Bild platzieren (erfordert reeftank mit der Rolle `alarms`).

## Wasserwerte (`custom:reef-parameters-card`)

Ein Diagramm pro verfolgtem Wert (KH, Ca, Mg, Fe…), gezeichnet über seinen Zonen grün (gewünscht), orange (akzeptabel) und rot (Gefahr); der letzte Wert nimmt die Farbe seiner Zone an.

Ohne `parameters` folgt die Karte dem, was die Integrationen bereits führen: zuerst den Chemiesensoren der reeftank-Integration — der maßgeblichen Quelle, in der ein von Hand eingegebener Test abgelegt wird —, dann einem ReefDose-Kopf in assistierter Dosierung für einen Wert, den reeftank nicht abdeckt. In beiden Fällen wird das Diagramm aus den Ergebnissen gezeichnet, die die Integration aufbewahrt, und die Schaltfläche ✎ öffnet sie, um eines zu einem früheren Datum hinzuzufügen, zu korrigieren oder zu löschen. Jede andere Entität (ein von einer Automatisierung erfasster Test, ein ICP-Ergebnis…) wird aus dem Recorder gezeichnet.

### Einem einzelnen Aquarium folgen

Mit `aquarium` folgt die Karte nur diesem Becken: den dafür abgelegten Chemiesensoren und den darin platzierten ReefDose-Köpfen, nie denen eines anderen Beckens. Der visuelle Editor listet die Aquarien auf und schreibt ihre **ID**, nicht ihren Namen: Das Umbenennen eines Beckens — oder einer Entität — ändert also nichts. Die Überschrift trägt dann den Namen des Aquariums, sofern `title` nichts anderes vorgibt.

`parameters` wird dann als **Überschreibung** gelesen, die über die Liste des Aquariums gelegt wird: eine eigene Quelle, ein `name`, `ranges` oder `hide: true`, um einen Wert auszublenden. Ein erstmals getesteter Wert erscheint von selbst, und die Konfiguration enthält nur, was Sie geändert haben.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Ohne `aquarium` ersetzt die Liste wie bisher die Vorgaben, und die Werte aller Aquarien stehen gemischt in derselben Karte.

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

`ranges` sind optional für `kh ca mg k no2 no3 po4 i fe salinity ph`, die übliche Zonen haben; das Attribut `ranges` der Entität hat Vorrang, wenn sie eines besitzt.

### Balken oder Anzeige, Farben, Wasser

Diese Optionen gelten für die ganze Karte und stehen alle im visuellen Editor:

| Option          | Werte                                         | Wirkung                                                                                                                                 |
| --------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (Vorgabe), `gauge`                      | Ein Balken mit Markierung oder ein Zifferblatt mit Zeiger                                                                               |
| `columns`       | automatisch (Standard), `1` bis `6`           | Kacheln nebeneinander, vereinfacht, wenn sie schmal sind; auf dem Telefon so viele, wie passen. Automatisch: zwei, eine auf dem Telefon |
| `water`         | automatisch (Vorgabe), `marine`, `freshwater` | Wasser, für das die Standardgrenzen gelten. Automatisch: das Wasser des verfolgten Aquariums, ohne Aquarium Riff                        |
| `stats`         | `true` (Vorgabe), `false`                     | Minimum, Mittelwert und Maximum über das Zeitfenster, die Extremwerte mit Datum                                                         |
| `graph_fill`    | `true` (Vorgabe), `false`                     | Die Fläche unter den Kurven ist in den Farben der Zonen schattiert                                                                      |
| `colors`        | fünf Farben                                   | Farben der Zonen: Gefahr unten, akzeptabel unten, gewünscht, akzeptabel oben, Gefahr oben. `null` behält die Farbe des Themes           |

Ein Wert kann eigene `ranges` und `colors` haben: Im Editor steht jede Farbe zwischen den Grenzen ihrer Zone, und ↺ stellt die Vorgaben wieder her.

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

Die Kurve nimmt für jeden ihrer Werte die Farbe seiner Zone an, nicht die des letzten Werts.

In Süßwasser haben `temperature ph kh no2 no3 po4 o2` eigene übliche Grenzen, `nh3 nh4` behalten ihre; die übrigen werden ohne Zonen angezeigt, bis Sie ihnen `ranges` geben. Die Standardgrenzen folgen der Einheit des Sensors (NH4 in ppb oder ppm, °C oder °F); die von Ihnen eingegebenen `ranges` gelten in dieser Einheit.

`par`, `lux` und `kelvin` (Licht) haben keine üblichen Grenzen: Sie hängen von den Korallen und der Uhrzeit ab. Geben Sie ihnen `ranges`, um eine Anzeige zu erhalten.

### Größen (card-mod)

Die Höhe des Diagramms und des Balkens sowie die Größe des Werts lassen sich mit [card-mod](https://github.com/thomasloven/lovelace-card-mod) ändern. Lassen Sie `ha-card` am Anfang jeder Regel stehen: Sonst haben die Stile der Karte Vorrang.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* Diagramm */
    ha-card .gauge { height: 18px; } /* Balken */
    ha-card .value b { font-size: 34px; } /* Wert */
```

### Reihenfolge der Werte

Im visuellen Editor stehen die verfolgten Werte zuerst, in der Reihenfolge der Karte: Ziehen Sie sie an ihrem Griff (oder nutzen Sie die Schaltflächen ▲ ▼, wenn Home Assistant seine Sortierkomponente nicht geladen hat). Bei einem Aquarium wird die Reihenfolge als `order` geschrieben; nicht genannte Werte folgen danach, sodass ein erstmals getesteter Wert trotzdem am Ende erscheint. Ohne Aquarium ist die Reihenfolge von `parameters` die der Karte.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

Die Anzeige geht nie unter null, wenn alle Grenzen eines Werts positiv sind (eine Konzentration).
