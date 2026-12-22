[← Zurück zur Hauptseite](README.de.md)

# Aquarienansicht

Die Aquarienansicht in Aktion:

[![Video ansehen](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Eine zweite Karte, `custom:reef-aquarium-card`, zeigt ein Foto Ihres Beckens mit seinen Geräten und Entitäten, das Wasser beleuchtet von Ihren Lampen und, wenn Sie möchten, lebendige Fische und Korallen. Sie benötigt die [ReefTank-Integration](https://github.com/Elwinmage/ha-reeftank-component), die die Aquarien und ihre Bilder speichert.

## Die Ansicht

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Anders als bei den Geräteansichten gibt es keine festen Zonen: Sie platzieren Ihre Geräte und Entitäten, wo Sie wollen, auf Ihrem Bild.

- **Bild**: Das Foto der Ansicht oder das gezeichnete Wasser, ab der Stufe `light` von Ihren Lampen getönt.
- **Geräte und Entitäten**: Ein Tippen auf ein Gerät öffnet seine Ansicht in dieser Karte, auf eine Entität ihre übliche Aktion. Ein Gerät kann auch auf dem Bild umrandet werden (Rechteck, Lasso oder Polygon), statt als Miniatur zu erscheinen.
- **Klickbare Zonen**: Ein Tippen auf eine klickbare Zone öffnet eine andere Ansicht des Aquariums (zum Beispiel das Technikbecken im Unterschrank); die Schaltfläche ← führt zur vorherigen zurück.

## Erste Schritte

1. Fügen Sie einem Dashboard eine **Reef Aquarium Card** hinzu (`custom:reef-aquarium-card`).
2. Legen Sie in ihrem Editor ein Aquarium an (**Neues Aquarium**), dann **Szene bearbeiten**.
3. **Ansichten**: ein Foto Ihres Beckens hochladen, das Wasser umranden, Sandlinie und Steine nachzeichnen.
4. **Geräte** und **Licht & Strömung**: Geräte und Entitäten auf das Bild ziehen, Lampen platzieren.
5. **Besatz**: Fische, Wirbellose, Korallen und Pflanzen hinzufügen, dann speichern.

Vom Foto zum lebendigen Becken, jeweils in etwa zwei Minuten: Wasser und Steine umranden, Besatz und Geräte hinzufügen, den Lampen folgen, dann das Becken in House View. Ein Süßwasserbecken:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Ein Süßwasserbecken, aus einem Foto erstellt"/>

… und ein Riffbecken mit 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Ein Riffbecken mit 2000 L, aus einem Foto erstellt"/>

Die Kartenkonfiguration enthält nur die Aquarium-ID; alles andere speichert die Integration:

```yaml
type: custom:reef-aquarium-card
aquarium: a1b2 # chosen in the card editor
render: static # optional: static, light or full; can only lower the aquarium's level
view: front # optional: the view to start on
adaptive_resolution: true # optional: lower the resolution of the fish and corals while the display cannot keep up
max_pixel_ratio: 0.75 # optional: cap of the resolution (pixels per screen pixel), e.g. on a wall tablet
show_fps: false # optional: frame rate, resolution and browser id in a corner
browsers: # optional: options per browser, by id or pattern with *; name a browser once with ?browser_id=<name> in the address
  "tablette-*": { render: light, max_pixel_ratio: 0.75 }
```

Mit einem ReefBeat-Cloud-Konto füllt das Cloud-Aquarium Maße, Lampen und Fütterungs-Kurzbefehle vor und filtert die Red-Sea-Geräte.

## Der Szeneneditor

Ein Vollbilddialog, aus dem Karteneditor geöffnet, mit sieben Reitern:

### Aquarium

<img src="../img/aquarium/editor_aquarium.png"/>

Name, Maße, das passende Cloud-Aquarium, Licht, unter dem die Fotos entstanden, Darstellungsstufe, Dunkelheit des Wassers nachts.

- **Netto-Wasservolumen (L)**: Becken und Technikbecken, ohne Gestein und Sand. Von der Dosierregelung der ReefDose genutzt. → [Dosierregelung](reefdose.de.md#dosierregelung)

### Ansichten

<img src="../img/aquarium/editor_views.png"/>

Bilder; für jedes Wasser: Umriss, Sandlinie (vorne und hinten), Steine mit ihrer Tiefe, anklickbare Zonen, gezeichneter Hintergrund und seine Texturen.

- **Sand und Felsen**: Zeichnen Sie die Sandlinie an der Frontscheibe (und an der Rückwand, wenn das Bild die Sandoberfläche zeigt) und umranden Sie die Felsen mit ihrer Tiefe: Fische bleiben über dem Sand, schwimmen hinter den Felsen, und Bodenbewohner kriechen darauf.
- **Gezeichnetes Dekor**: Ist das Foto des Wassers unbrauchbar, kann das Wasser gezeichnet werden (Wasser, Sand, Felstexturen des Katalogs), der Rest des Bildes bleibt erhalten.

### Geräte

<img src="../img/aquarium/editor_devices.png"/>

Ihre Geräte und Entitäten nach Etage und Bereich, auf das Bild gezogen.

Aktivieren Sie **Beschriftung ausblenden**, um nur den Wert anzuzeigen, und wählen Sie seine **Textfarbe**: Die Beschriftung bleibt im Editor erhalten.

### Licht & Strömung

<img src="../img/aquarium/editor_lights.png"/>

Lampen, die jedes Wasser beleuchten, und ihre Position; Pumpen, die das Wasser bewegen.

- **Lichtvorschau**: Aktivieren Sie sie, um eine Farbtemperatur (9.000 bis 23.000 K, der Bereich der ReefLED) und eine Intensität auf dem Bild auszuprobieren. An die Lampen wird nichts gesendet.

### Besatz

<img src="../img/aquarium/editor_livestock.png"/>

Fische, Wirbellose, Korallen und Pflanzen. Jede Gruppe öffnet sich für sich — immer nur eine, die Listen werden lang — und darin zeigt eine Art nur ihr Bild und ihren Namen, bis Sie sie zum Bearbeiten anklicken.

- **Wirbellose**: Garnelen, Krabben, Einsiedlerkrebse, Schnecken, Seeigel, Seesterne... Jede Art trägt den Untergrund, auf dem sie lebt, neben ihrem Namen: Sand, Scheibe, Gestein oder festsitzend. Eine Garnelle oder Schnecke bewegt sich selbst; eine **festsitzende** Art (Mördermuschel, Röhrenwurm) wird dort gezeichnet, wo Sie ihren Platz setzen, und wiegt sich in der Strömung, wenn der Katalog ihre Biegsamkeit angibt. Ein Pistolenkrebs grabt: hin und wieder arbeitet er am Eingang seines Baus und schiebt eine Sandwolke heraus.
- **Verhalten**: Schwärme, Freiwasserschwimmer, Bodenbewohner, Fische mit festem Revier, Grundeln, die aus ihrem Bau schauen; nachts verstecken sich die Fische oder ruhen, unter einem Schleier, der das Becken lesbar lässt.
- **Arten**: Fische, Wirbellose, Korallen und Pflanzen stammen aus dem [ReefTank-Katalog](https://github.com/Elwinmage/reeftank-catalog), den die Integration herunterlädt und aktuell hält. Der Editor listet sie mit einer Miniatur auf; ein Name, der nicht im Katalog steht, schwimmt als generischer Fisch.

### Fütterung

<img src="../img/aquarium/editor_feeding.png"/>

Entitäten, die eine Fütterung protokollieren, und wo das Futter fällt.

- **Fütterungspunkte**: Ein Gerät oder eine Entität des Reiters **Geräte** kann ein Fütterungspunkt sein, an dem sich die Fische sammeln. Wird ein Futterautomat dazu gemacht, kommt auch seine Fütterungsentität zu den Quellen und der Punkt wird an sie gebunden; jede Quelle listet ihre Punkte.

### Überwachung

<img src="../img/aquarium/editor_monitoring.png"/>

Die Entitäten für pH, ORP, CO2 im Raum und KH-Tests, was eine Kalibrierung anzeigt, die Alarmschwellen und der Status der Überwachung.

Die Alarme vergleichen das Becken mit seinem eigenen jüngsten Verlauf.

## Darstellungsstufen

Jedes Aquarium wird in einer von drei Stufen dargestellt; eine Karte kann sie senken, z. B. auf einem langsamen Wandtablet:

| Stufe                   | Zeigt                      |
| ----------------------- | -------------------------- |
| **Statisch** (`static`) | Bild, Geräte und Entitäten |
| **Licht** (`light`)     | plus die Farbe der Lampen  |
| **Voll** (`full`)       | plus Fische und Korallen   |

Ein Foto des Technikraums mit live angezeigten Geräten ist ein vollwertiges `static`-Aquarium.

## In House View

[House View](https://github.com/Elwinmage/ha-house-view-component) zeichnet Ihr Zuhause in 3D auf dem Dashboard. Die Aquarienansicht nimmt darin ihren Platz ein, am Becken: Eine Zone in der Größe des Aquariums zeigt die Ansicht live, mit bewegten Fischen, und ein Tippen öffnet sie in einem Fenster. In dieser Karte ist nichts einzustellen: Die Zone wird im Editor von House View hinzugefügt (_Antippbare Zonen_ → _Aquarium hinzufügen_), das Ihre Aquarien selbst findet.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="House-View-Demo" width="300"/></a>

Die vollständige Anleitung (Szeneneditor, Entitäten, Dienste, Katalog) steht im [ReefTank-README](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/de/README.de.md).
