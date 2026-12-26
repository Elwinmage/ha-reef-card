[← Zurück zur Hauptseite](README.de.md)

# Chihiros-Dosierpumpen

Die Karte zeichnet die Chihiros-Dosierpumpen (2 und 4 Köpfe) wie einen Reefdoser EVO: die Pumpe, eine Flasche je Kopf mit Füllstand und Reichweite in Tagen, den Tageskreis (heute dosiert / Tagesdosis) und die Warteschlange der heute noch anstehenden Dosen.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Was benötigt wird

| Integration                                                                                                                                        | Aufgabe                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Steuert die Pumpe über Bluetooth: Zeitpläne, manuelle Dosen, Zähler, Behälter, Kalibrierung                                                                         |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Unterscheidet die Köpfe für die Karte und ergänzt, was die Pumpe nicht hat: den Zusatz eines Kopfes, seine **assistierte Dosierung** und seine **Wartungsaufgaben** |

Die chihiros-Integration wird unverändert verwendet, nichts wird von ihr verlangt: zu welchem Kopf eine Entität gehört, steht nur in ihrer eindeutigen ID, die eine Karte nicht lesen kann. ReefTank veröffentlicht die Zuordnung der Entitäten der Pumpe, Kopf für Kopf (Sensor `doser_heads`, am Gerät der Pumpe). Ohne ReefTank zeigt die Karte das an, statt die Pumpe zu zeichnen, mit einer Schaltfläche zur Installation über HACS und einer zum Hinzufügen der Integration; ist ReefTank geladen, hat die Pumpe aber noch nicht zugeordnet (ältere Version, Pumpe vor einem Neuladen gefunden), öffnet eine Schaltfläche die Integration.

Sobald es eine Pumpe steuert, lädt ReefTank die **Wassertests**, **Parameter** und **Zusätze** des [ReefTech-Katalogs](https://github.com/Elwinmage/reeftech-catalog) herunter und hält sie aktuell (ein Gerät _ReefTank dosing catalog_ mit einer Update-Entität je Abschnitt, einem Schalter für automatische Updates und einer Taste _Jetzt aktualisieren_): die von der assistierten Dosierung angebotenen Tests, ihre Ablesetabellen, Zielwerte und Toleranzen der Parameter. Vor dem ersten Download oder offline dient der mit ReefTank gelieferte Stand.

Beide chihiros-Integrationen funktionieren, je nachdem, welche installiert ist: die von TheMicDiet (ein Dienst `set_dosing_schedule`; vor 2.0.0 Entitäten des Zeitplan-Editors) und die von SH1FT-W (ein Dienst `set_dosing_program`; nur die älteren 4-Kanal-Pumpen `DYDOSE`). ReefTank liest und schreibt jede auf ihre Art und gibt der Karte dieselbe Zuordnung und dasselbe Programm. Die Integration von SH1FT-W hat kein 24-Stunden-Programm, nimmt einen benutzerdefinierten Zeitraum und kalibriert mit ihrer Aktion `chihiros.calibrate_pump`.

Die Pumpe wird an Hersteller und Modell erkannt (`Chihiros` / `Dosing Pump`); Lampen, Rührer und Heizer derselben Integration werden ausgelassen. Die Ansicht folgt der in der chihiros-Integration eingestellten Kopfanzahl (Konfigurieren): 2 oder 4 (8 wird vorerst wie 4 gezeichnet).

## Die Ansicht

### 1. Die Pumpe

- **⚙**: die Kalibrierung. _Pumpe kalibrieren_ öffnet eine Home-Assistant-Reparatur (Glocke oder Einstellungen > System > Reparaturen), die den Assistenten der Hersteller-App für einen Kopf durchläuft. Die Kalibrieraufgabe des Kopfes wird danach von selbst als erledigt markiert.
- **🔧**: die Wartungsaufgaben der Pumpe (orange, wenn eine bald fällig ist, blinkend bei Verzug).

### 2. Ein Kopf

- **Kreis**: heute dosiert gegenüber der Tagesdosis. Tippen: Kopfkonfiguration; Halten: Zeitplan ein/aus.
- **Becher**: eine manuelle Dosis des im Dialog eingestellten Volumens.
- **Flasche**: der Zusatz des Kopfes, sein Füllstand und seine Reichweite. Tippen: der Zusatz, im Zusatz-Katalog gewählt wie bei einer ReefDose (Bild, Marke, Größen); danach setzt eine Schaltfläche je Verkaufsgröße die Behältergröße der Integration und markiert die Flasche als voll. Später öffnet Tippen den Behälter (Größe, Inhalt, nachgefüllt, Resttage, gesamt dosiert, letzte Kalibrierung).

### 3. Kopfkonfiguration

- **Zeitplan**: der Editor der ReefDose — einmalig, 24 Stunden, Timer, benutzerdefiniert, die Tage — mit den Typen und der Zahl der Dosen oder Zeiträume, die die Integration des Kopfes annimmt. _Speichern_ sendet ihn über ReefTank an die Pumpe (`reeftank.doser_schedule`), vorher erreicht nichts die Pumpe.
- **In der Chihiros-App eingestelltes Programm**: Die Pumpe kann es nicht zurückgeben, die Karte kennt es also nicht. Solange kein ganzer Tag gesehen wurde, zeigt der Kreis das Dosierte ohne Ziel; danach schätzt ReefTank das Programm aus den von der Pumpe gezählten Dosen (Menge, Zeiten auf etwa 5 Minuten genau, nur die Tage mit gesehener Dosis; eine manuelle Dosis aus der App zählt mit), für den Kreis, die Warteschlange und den Editor. _Speichern_ ersetzt das Programm der App: zuerst Tage und Mengen prüfen, danach nicht mehr in der App ändern.
- **Assistierte Dosierung**: wie bei einer ReefDose (siehe [assistierte Dosierung](reefdose.de.md)): ReefTank schlägt aus Ihren Tests eine Tagesdosis vor, erfasst im Aquarium, auf dem die Pumpe platziert ist (oder im einzigen Aquarium), mit einem Test des Katalogs abgelesen oder eingegeben. Beim Anwenden wird die Tagesdosis geschrieben (oder die Timer-Dosen skaliert) und der Zeitplan gespeichert. Die Tests sind die des Aquariums: dort einen zu korrigieren oder zu löschen genügt.

  Vom Wassertest bis zur Pumpe: KH per Titration, Iod mit einer Farbkarte, dann mit [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), das die Küvette anstelle des Auges abliest und den Wert sendet (Beispielwerte):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Assistierte Dosierung an einer ReefDose, einem Reefdoser EVO und einer Chihiros-Pumpe"/>

### 4. Warteschlange

Die heute noch anstehenden Dosen aus den Programmen einmalig, 24 Stunden und Timer der Köpfe mit laufendem Zeitplan (ein benutzerdefiniertes Programm verteilt die Pumpe selbst: es wird nicht aufgeführt).

## Wartungsaufgaben (ReefTank)

| Aufgabe                 | Standard | Bereich                                                       |
| ----------------------- | -------- | ------------------------------------------------------------- |
| Kalibrierung des Kopfes | 4 Wochen | 1 bis 26 Wochen — nach einer Kalibrierung von selbst erledigt |
| Schlauchwechsel         | 6 Monate | 1 bis 24 Monate                                               |

## Übersetzungsschlüssel

Karte und ReefTank finden die Entitäten der chihiros-Integration über ihre Übersetzungsschlüssel. `scripts/check_third_party.py` prüft sie bei jedem Commit und wöchentlich gegen deren Repository (Workflow _Third-party translations_, der einen Pull Request öffnet, wenn ein Schlüssel upstream umbenannt wurde).
