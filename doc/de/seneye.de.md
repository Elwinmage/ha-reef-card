[← Zurück zur Hauptseite](README.de.md)

# Seneye-Monitore

Die Karte zeichnet die Seneye-Monitore Reef, Home und Pond so, wie sie sind, mit lebendig gewordenen Symbolen auf der Vorderseite: Jedes nimmt die Farbe seines Messwerts an, und ein kleiner Pfeil daneben zeigt den von Seneye gemessenen Trend (steigend ↗, fallend ↘, stabil ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Was benötigt wird

| Integration                                                                 | Rolle                                                                                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Liest die Monitore aus der Seneye-Cloud (ein Gerät pro Becken): Messwerte, Messkarte, Verbindung, Wartung                              |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Optional: legt NH3, NH4 und O2 des Monitors als Wasserwerte des Aquariums ab, in dem er platziert ist, neben Ihren Tests (siehe unten) |

Die Seneye-Integration wird unverändert genutzt. Sie gibt ihren Entitäten keinen Übersetzungsschlüssel: Die Karte findet sie über die Namen, die die Integration ihnen gibt (`sensor.<becken>_ammonia_nh3`...), und bei einer umbenannten Entität über das, was sie über sich selbst sagt (Geräteklasse, Name). `scripts/check_third_party.py` prüft diese Namen bei jedem Commit und jede Woche gegen die Integration.

Der Monitor wird an seiner Domäne (`seneye`) erkannt; sein Modell (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) benennt die Ansicht.

## Die Ansicht

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Strom und Cloud

- **⏻**: grün, solange der Monitor verbunden ist, rot, wenn Seneye ihn als getrennt meldet.
- **WLAN**: grün, solange die Messwerte frisch sind, orange (mit „!“), wenn der letzte älter als zwei Stunden ist, rot und durchgestrichen bei Trennung.

### 2. Temperatur, NH3 und pH

Jede Anzeige nimmt die Farbe ihres Messwerts an:

| Farbe  | Bedeutung                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------- |
| Grün   | Im Referenzbereich des Parameters                                                              |
| Orange | Außerhalb des Bereichs, noch im akzeptablen Bereich                                            |
| Rot    | Jenseits des akzeptablen Bereichs (die Anzeige blinkt)                                         |
| Grau   | Kein Wert: keine Messkarte, abgelaufene oder falsche Messkarte, außerhalb des Wassers, offline |

Die Bereiche sind die der Wasserwerte des [ReefTech-Katalogs](https://github.com/Elwinmage/reeftech-catalog), dieselben wie bei der [Parameterkarte](alarms-parameters.de.md): NH3 über 0,02 ppm liegt in jedem Wasser außerhalb. Die Bereiche für Temperatur und pH gelten für Riffaquarien, daher liest ein Seneye Home oder Pond für diese beiden die Warnung, die Seneye selbst mit jedem Messwert sendet (rot, wenn eine vorliegt). Eigene Bereiche lassen sich in den Optionen festlegen (siehe unten).

Der Pfeil neben einer Anzeige ist der Trend, den Seneye aus seinen letzten Messungen berechnet. Ein Tippen auf eine Anzeige öffnet ihren Verlauf.

### 3. Messkarte

Der Ring leert sich mit dem Alter der Messkarte (voller Ring: 30 Tage): orange in ihren letzten 7 Tagen, rot und blinkend nach Ablauf oder wenn der Monitor eine falsche Messkarte erkennt.

### 4. Außerhalb des Wassers, Wartung

- **Außerhalb des Wassers**: Der Monitor färbt sich blau, und ein durchgestrichener Tropfen blinkt auf seiner Vorderseite.
- **Wartung** (Warnungen auf seneye.me ausgesetzt): Die Anzeigen werden blasser, mit einem Schraubenschlüssel.

### 5. Neben dem Monitor

Die Messwerte ohne Platz auf der Vorderseite, wenn das Modell sie hat (Reef): NH4 und O2 (mit dem Punkt ihres Bereichs), PAR, Lux, Farbtemperatur und Licht, jeweils mit Trend; dazu die verbleibenden Tage der Messkarte. Der Zustand des Monitors erscheint als Chips neben seinem Namen (getrennt, veraltete Messwerte, außerhalb des Wassers, falsche oder abgelaufene Messkarte, Wartung).

**Lichtspektrum**: die Anteile von Rot, Grün und Blau, mit PAR oder Lux betitelt, je nach dem Widget von seneye.me, aus dem sie stammen (ein Home oder Pond hat nur Lux). Mehr als diese drei Prozentwerte liefert Seneye nicht: Es wird keine Wellenlänge gemessen. Sie fehlen in der offiziellen API: Die Integration liest sie höchstens alle 30 Minuten von der Website seneye.me (Option _Light spectrum_), und sie verschwinden aus der Karte, wenn kein aktueller Wert vorliegt.

Mit `spectrum_style: curve` das _rohe_ Spektrum: eine Kurve durch die drei Werte. **Es sind die Rohdaten des 3-Farben-Sensors, mehr lässt sich von seneye.me nicht lesen**: Die Korrektur, die Seneye auf die eigenen Grafiken anwendet, fehlt, daher weicht die Kurve von der auf seneye.me ab. Nur die drei Punkte sind Daten; die Form dazwischen und ihre Wellenlängen (465, 545 und 620 nm) sind eine Konvention der Zeichnung. Fehlt eine Farbe, werden stattdessen die Balken gezeigt.

## Optionen

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Option           | Werte                                          | Wirkung                                                                                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (Standard), `gauges`                   | `rings`: das Symbol in einem Ring seiner Farbe, der Wert links davon. `gauges`: jede Anzeige ist eine Skala des Bereichs, mit dem Wert in der Mitte und einer Nadel an seiner Position                                                                    |
| `side_style`     | `list` (Standard), `gauges`                    | Aussehen der Messwerte neben dem Monitor                                                                                                                                                                                                                  |
| `readings`       | Liste von Messwerten                           | Die anzuzeigenden Messwerte in ihrer Reihenfolge: Die ersten vier, die der Monitor hat, stehen auf ihm, die übrigen daneben; nicht genannte sind ausgeblendet. Möglich: `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | ja (Standard), `false`                         | Die Symbole (Thermometer, NH3, pH, Messkarte...), auf dem Monitor und daneben. Ohne sie steht der Wert im Ring                                                                                                                                            |
| `show_units`     | ja (Standard), `false`                         | Die Einheiten (°C, ppm, pH...), auf dem Monitor und daneben                                                                                                                                                                                               |
| `show_spectrum`  | ja (Standard), `false`                         | Die Anteile von Rot, Grün und Blau am Licht neben dem Gerät, wenn die Integration sie hat                                                                                                                                                                 |
| `spectrum_style` | `bars` (Balken, Standard), `curve` (Kurve)     | Darstellung des Lichtspektrums                                                                                                                                                                                                                            |
| `water`          | automatisch (Standard), `marine`, `freshwater` | Wasser, für das die Standardbereiche gelten. Automatisch: das Wasser des ReefTank-Aquariums, in dem der Monitor platziert ist, sonst Riff für einen Seneye Reef; ein Home oder Pond in unbekanntem Wasser liest die Warnung von Seneye                    |
| `ranges`         | `{messwert: [min, unten, oben, max]}`          | Eigene Bereiche für `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: akzeptabler Bereich, unten/oben: Referenzbereich)                                                                                                                     |

`par` und `lux` haben keine üblichen Grenzen: Ohne `ranges` ist ihre Skala ein neutraler Bogen. Geben Sie ihnen 0 als Minimum, sonst sind sie jede Nacht rot.

Das Aussehen wird im Karteneditor gewählt (_Anzeigen_). In YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <Geräte-ID>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Wasserwerte (ReefTank)

Platzieren Sie den Monitor auf einer Ansicht Ihres Aquariums (Aquarium-Editor): ReefTank verknüpft dann NH3, NH4 und O2 mit den Wasserwerten dieses Aquariums. Jeder Parameter zeigt den neueren Wert aus Ihrem letzten Test und der Messung des Monitors, sodass Parameterkarte, Alarme und Verlauf dem Seneye ohne eingegebenen Test folgen. Sein pH kann der Überwachung des Aquariums als pH-Sonde übergeben werden.

## Simulator

Der [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) stellt ein Seneye-Konto mit einem Reef- und einem Home-Monitor bereit und kann eine Ammoniakspitze, eine abgelaufene Messkarte, eine Trennung oder einen Monitor außerhalb des Wassers abspielen.
