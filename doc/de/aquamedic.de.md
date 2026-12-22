[← Zurück zur Hauptseite](README.de.md)

# Aqua Medic

Aqua Medic mit ha-reef-card in Aktion:

[![Video ansehen](https://img.youtube.com/vi/9Gh4YE6Ck9g/0.jpg)](https://www.youtube.com/watch?v=9Gh4YE6Ck9g)

Ansichten für die Pumpen von [ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component):

| Gerät                                  | Ansicht der Karte         |
| -------------------------------------- | ------------------------- |
| EcoDrift / SmartDrift (Strömungspumpe) | `aquamedic-smartdrift`    |
| DC Runner (Förderpumpe)                | `aquamedic-dcrunner`      |
| DC Runner (Abschäumerpumpe)            | `aquamedic-dcskimmer`     |
| Reefdoser EVO 1 (Dosierpumpe)          | `aquamedic-reefdoserevo1` |
| Reefdoser EVO 3 (Dosierpumpe)          | `aquamedic-reefdoserevo3` |
| Reefdoser EVO 5 (Dosierpumpe)          | `aquamedic-reefdoserevo5` |

<p align="center">
<img src="../img/aquamedic/smartdrift.png" width="30%"/>
<img src="../img/aquamedic/dcrunner.png" width="30%"/>
<img src="../img/aquamedic/dcskimmer.png" width="30%"/>
</p>

Förderpumpe und Abschäumerpumpe sind dieselbe Hardware: Die Karte zeigt eine
Rollenauswahl, bis die Auswahl **Pumpenrolle** der Integration gesetzt ist,
und wechselt dann von selbst zur passenden Ansicht.

<img src="../img/aquamedic/role_picker.png"/>

## Was die Ansicht zeigt

Die Karte ist in 4 Zonen gegliedert:

1. Obere Leiste
2. Fehler
3. Geschwindigkeit
4. Zeitfenster-Programm

<img src="../img/aquamedic/aquamedic_zones.png"/>

## Obere Leiste

<img src="../img/aquamedic/zone_1.png"/>

Ein/Aus, Futterpause, Timer und 0-10V-Steuerung, jeweils
mit einem Klick umgeschaltet; das Zahnrad öffnet die Einstellungen (alle
Entitäten der Pumpe, ihre Rolle und ihre Fehlersensoren). Eine SmartDrift
ergänzt den Schalter Impuls / Gezeiten und ihren Wellenmodus (Klick:
Detailansicht).

## Fehler

<img src="../img/aquamedic/zone_2.png"/>

Eine blinkende Zeile nennt die Fehler, die die Pumpe meldet
(Trockenlauf, blockierter Rotor, Übertemperatur…). Solange die Pumpe
gesund ist, wird nichts gezeichnet.

## Geschwindigkeit

<img src="../img/aquamedic/zone_3.png"/>

Ein Ring auf dem Bild und ein Schieberegler darunter
(Motordrehzahl bei einer DC Runner, Durchfluss bei einer SmartDrift, die
zusätzlich einen Regler für die Wellenfrequenz erhält). Bei einer
SmartDrift sitzt der Ring auf der Frontkappe der Pumpe, die Zahl in seiner
Mitte. Beide verschwinden, solange die Pumpe über ihren 0-10V-Eingang
gesteuert wird, da die Integration die Geschwindigkeit dann sperrt. Beim
Loslassen behält der Regler seinen neuen Wert, bis die Pumpe ihn meldet.

## Zeitfenster-Programm

<img src="../img/aquamedic/zone_4.png"/>

Der Tag von 00:00 bis 24:00, ein Block je
Zeitfenster — seine Höhe ist die programmierte Geschwindigkeit, eine
Futterpause ist über die volle Höhe gestrichelt, ein Stopp ist ein dünner
Balken auf der Grundlinie. Ein roter Cursor markiert die aktuelle Uhrzeit.
Das Diagramm ist abgeblendet, solange der Timer aus ist, weil die Pumpe
das Programm dann ignoriert.

## Animationen

Das Bild zeigt, was die Pumpe gerade tut:

- **SmartDrift / EcoDrift**: Vier gewellte Strahlen fächern sich von der
  Vorderseite der Pumpe auf. Sie schwellen im Takt der Wellenfrequenz an und
  bleiben im Modus mit konstantem Durchfluss gleichmäßig.
- **DC Runner**: Wasser wird in den Einlass gesaugt und aus dem Auslass nach
  oben gedrückt.
- **DC Skimmer**: das schäumende Bild, solange die Pumpe läuft, das ruhende,
  wenn sie aus ist oder von der Futterpause gehalten wird; Bänder steigen in
  der Reaktionskammer auf, schneller mit der Motordrehzahl, und Blasen
  platzen im Schaumtopf. Es gibt keinen Zustand „Topf voll": Die
  Aqua-Medic-Firmware erkennt ihn nicht.

Das Wasser bewegt sich schneller, je höher die Geschwindigkeit ist. Es wird
nichts gezeichnet, solange die Pumpe aus ist, von der Futterpause gehalten
wird oder bei 0 % steht.

## Das Programm bearbeiten

<img src="../img/aquamedic/schedule_editor.png"/>

Klicken Sie auf das Diagramm (oder halten Sie das Timer-Symbol gedrückt), um
den Editor zu öffnen: eine Zeile je Zeitfenster mit Beginn, Ende, Modus und
Wert (Geschwindigkeit in %, oder Minuten für eine Futterpause), dazu
Frequenz und Gezeiten bei einer SmartDrift. Zeitfenster lassen sich
hinzufügen und entfernen. **Speichern** schreibt das gesamte Programm der
Pumpe über den Dienst `aquamedic.set_schedule` neu; **Abbrechen** ändert
nichts.

Der Editor setzt durch, was die Pumpe akzeptiert: Zeitfenster dürfen sich
weder überlappen noch über Mitternacht gehen (schreiben Sie ein Nachtfenster
als zwei Zeitfenster), ein DC-Runner-Zeitfenster läuft mit 30 % oder mehr,
eine Futterpause dauert 1 bis 60 Minuten, und eine Pumpe fasst 48
Zeitfenster.

> [!NOTE]
> Das Programm benötigt ha-aquamedic-component mit dem Sensor `schedule`.
> Mit einer älteren Version wird das Diagramm einfach nicht gezeichnet.

> [!NOTE]
> Eine DC Runner mit der alten Firmware (Geschwindigkeit `flow` genannt,
> kein Timer) verwendet dieselben Ansichten: Die Elemente, die ihr fehlen,
> sind ausgeblendet.

## Reefdoser EVO 1 / EVO 3 / EVO 5

Die Reefdoser EVO mit ha-reef-card in Aktion:

[![Video ansehen](https://img.youtube.com/vi/NVk8CmkF0Xc/0.jpg)](https://www.youtube.com/watch?v=NVk8CmkF0Xc)

<p align="center">
<img src="../img/aquamedic/reefdoser_evo5.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo3.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo1.png" width="32%"/>
</p>

Die Dosierpumpen werden wie eine [ReefDose](reefdose.de.md) gezeichnet: eine
Flasche pro Kopf, über einen Schlauch in der Farbe des Kopfes mit seinen
Anschlüssen verbunden, und rechts die heute noch anstehenden Dosen.

> [!IMPORTANT]
> Die Pumpe weiß nicht, was sie dosiert, und zählt keine Dosis. Ergänzung,
> Flasche und Vorrat jedes Kopfes führt ha-aquamedic-component (Version mit
> dem Ergänzungskatalog): jede Minute zieht sie von jeder Flasche ab, was die
> Dosiertabelle vorsah. Die Ergänzungen stammen aus demselben Katalog wie bei
> der ReefDose, die Flaschen erscheinen also ohne die redsea-Integration.

- **Kreis auf jedem Rotor**: heute dosierte Menge von der Tagesmenge, und
  gegebene Dosen von den Dosen des Tages (geplant, nicht gemessen). Grau,
  wenn das Kanalprogramm oder die Pumpe aus ist. Klick: Kopfkonfiguration;
  langes Drücken: Kanalprogramm an/aus.
- **Hand neben dem Kreis**: manueller Lauf des Kanals. Klick: ein Dialog
  mit dem Schalter; langes Drücken: direkt umschalten. Sie blinkt, solange die
  Pumpe läuft; danach ausschalten.
- **Flasche**: Klick auf die leere Flasche, um die Ergänzung im Katalog und
  dann ihre Größe zu wählen; Klick auf eine Flasche, um den Füllstand zu
  setzen oder die Ergänzung zu entfernen. Der Balken an der Flasche ist der
  Füllstand mit den verbleibenden Tagen; die Flasche warnt, wenn diese unter
  die **Vorratswarnung** der Pumpe (Zahnrad) fallen.
- **Warteschlange**: die anstehenden Dosen des Tages, in den Kopffarben.

<img src="../img/aquamedic/reefdoser_head_configuration.png" width="60%"/>

Die Kopfkonfiguration enthält den Programmschalter und das Intervall des
Kanals (übersprungene Tage zwischen zwei Dosiertagen), den manuellen Lauf,
die Kalibrierung (die EVO kalibriert einen Kanal nach dem anderen: Kanal,
Menge, Kalibrierschalter, gemessene Zeit) und die **Dosiertabelle**: bis zu
24 Dosen, je eine Uhrzeit und eine ganze Zahl mL. **Speichern** schreibt die
Tabelle des Kanals über `aquamedic.set_doser_schedule` neu.

> [!NOTE]
> Mit einem Intervall dosiert die Pumpe an einem von Intervall + 1 Tagen, an
> Tagen ihrer Wahl: die der Flasche entnommene Menge wird auf alle Tage
> verteilt.

### Assistierte Dosierung

Wie ein ReefDose-Kopf kann ein Kanal seine Tagesdosis aus Ihren
Testergebnissen vorschlagen ([ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component)):
Wählen Sie in der Kopfkonfiguration bei der Dosierregelung **Assistierte Dosierung**
und öffnen Sie dann **Assistierte Dosierung**. Dialog, Einstellungen und
Testverlauf sind die der [ReefDose](reefdose.de.md#dosierregelung). Ein
im ReefTank-Aquarium der Pumpe erfasster Test erreicht den Kanal sofort. Eine
angewendete Dosis passt die Dosiertabelle zu denselben Uhrzeiten an, in ganzen
mL.

Vom Wassertest bis zur Pumpe: KH per Titration, Iod mit einer Farbkarte, dann mit [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), das die Küvette anstelle des Auges abliest und den Wert sendet (Beispielwerte):

<img src="../img/demo/assisted-dosing.webp" width="800" alt="Assistierte Dosierung an einer ReefDose, einem Reefdoser EVO und einer Chihiros-Pumpe"/>

## Anordnung

Jede Ansicht hat ihren eigenen Rahmen und ihre eigene Platzierung, in den
Konstanten `PICTURE` und `LAYOUT` ihres Mappings (`dcrunner.mapping.ts`,
`dcskimmer.mapping.ts`, `smartdrift.mapping.ts`): wo das Bild sitzt, die
Mitte jedes Symbols, Mitte und Größe des Geschwindigkeitsrings. Auf dem Bild
gezeichnete Punkte sind in Prozent des Bildes angegeben, sodass sie beim
Verschieben oder Skalieren mitwandern. Wie jedes Element lassen sie sich
auch in der Konfiguration der Karte überschreiben.

---

[← Zurück zur Hauptseite](README.de.md)
