[← Terug naar de hoofdpagina](README.nl.md)

# Aquariumweergave

De aquariumweergave in actie:

[![Bekijk de video](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Een tweede kaart, `custom:reef-aquarium-card`, toont een foto van uw bak met uw apparaten en entiteiten erop, het water belicht door uw lampen en, als u dat wilt, levende vissen en koralen erin. Ze vereist de [ReefTank-integratie](https://github.com/Elwinmage/ha-reeftank-component), die de aquaria en hun afbeeldingen bewaart.

## De weergave

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Er zijn geen vaste zones zoals bij de weergaven van de apparaten: u zet uw apparaten en entiteiten waar u wilt op uw foto.

- **Afbeelding**: de foto van de weergave, of het getekende water, getint door uw lampen vanaf het niveau `light`.
- **Apparaten en entiteiten**: tikken op een apparaat opent zijn weergave in deze kaart; op een entiteit, haar gewone actie. Een apparaat kan op de foto ook worden omlijnd (rechthoek, lasso of veelhoek) in plaats van als miniatuur getoond.
- **Klikbare zones**: tikken op een klikbare zone opent een andere weergave van het aquarium (bijvoorbeeld de sump in het meubel); de knop ← keert terug naar de vorige.

## Aan de slag

1. Voeg een **Reef Aquarium Card** toe aan een dashboard (`custom:reef-aquarium-card`).
2. Maak in de editor een aquarium aan (**New aquarium**) en kies daarna **Edit the scene**.
3. **Views**: upload een foto van uw bak, omlijn het water, teken de zandlijn en de rotsen.
4. **Devices** en **Light & flow**: sleep uw apparaten en entiteiten op de foto en plaats uw lampen.
5. **Livestock**: voeg uw vissen, ongewervelden, koralen en planten toe, en sla op.

Van de foto tot de levende bak, elk in ongeveer twee minuten: het water en de rotsen omlijnen, bewoners en apparaten toevoegen, de lampen volgen, en daarna de bak in House View. Een zoetwaterbak:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Een zoetwaterbak op basis van een foto"/>

… en een rif van 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Een rifaquarium van 2000 L op basis van een foto"/>

De configuratie van de kaart bevat alleen de id van het aquarium; al het andere wordt door de integratie bewaard:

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

Met een ReefBeat-cloudaccount vult het aquarium uit de cloud de afmetingen, de lampen en de voedersnelkoppelingen vooraf in, en filtert het de Red Sea-apparaten.

## De scène-editor

Een venster op volledig scherm, geopend vanuit de kaarteditor, met zeven tabbladen:

### Aquarium

<img src="../img/aquarium/editor_aquarium.png"/>

Naam, afmetingen, het bijbehorende aquarium in de cloud, het licht waaronder de foto's zijn genomen, het renderniveau, de donkerte van het water 's nachts.

- **Net water volume (L)**: bak en sump, zonder rots en zand. Gebruikt door de doseerregeling van de ReefDose. → [Doseerregeling](reefdose.nl.md#doseerregeling)

### Weergaven (Views)

<img src="../img/aquarium/editor_views.png"/>

Afbeeldingen; voor elk water: de omtrek, de zandlijn (voor en achter), de rotsen met hun diepte, de klikbare zones, de getekende achtergrond en haar texturen.

- **Zand en rotsen**: teken de zandlijn tegen de voorruit (en tegen de achterwand als de bovenkant van het zand op de foto te zien is) en omlijn de rotsen met hun diepte: vissen blijven boven het zand, zwemmen achter de rotsen langs, en zandbewoners kruipen erover.
- **Getekend decor**: is de foto van het water niet bruikbaar, dan kan een water worden getekend (texturen voor water, zand en rots uit de catalogus), terwijl de rest van de foto behouden blijft.

### Apparaten (Devices)

<img src="../img/aquarium/editor_devices.png"/>

Uw apparaten en entiteiten per verdieping en ruimte, die u op de foto sleept.

Vink **Hide the label** aan om alleen de waarde te tekenen, en kies haar **Text colour**: in de editor blijft het label staan.

### Licht en stroming (Light & flow)

<img src="../img/aquarium/editor_lights.png"/>

De lampen die elk water belichten en hun plaats; de pompen die het water laten bewegen.

- **Light preview**: vink dit aan om een kleurtemperatuur (9.000 tot 23.000 K, het bereik van de ReefLED) en een intensiteit op de foto uit te proberen. Er wordt niets naar de lampen gestuurd.

### Bewoners (Livestock)

<img src="../img/aquarium/editor_livestock.png"/>

Vissen, ongewervelden, koralen en planten. Elke groep opent apart — één tegelijk, want de lijsten worden lang — en daarin toont een soort haar afbeelding en naam, tot u erop klikt om ze te bewerken.

- **Ongewervelden**: garnalen, krabben, heremietkreeften, slakken, zee-egels, zeesterren… Bij elke soort staat naast de naam het oppervlak waarop ze leeft: het zand, het glas, de rots, of voorgoed vastgezet. Een garnaal of een slak gaat haar eigen gang; een **vastzittende** soort (een doopvontschelp, een kokerworm) wordt getekend waar u haar plaats kiest, en wiegt mee met de stroming als de catalogus aangeeft hoe soepel ze is. Een pistoolgarnaal graaft: af en toe werkt ze aan de ingang van haar hol en duwt ze een wolkje zand naar buiten.
- **Gedrag**: scholen, zwemmers in het open water, zandbewoners, vissen die rond een vaste plek leven, grondels die uit hun hol gluren; 's nachts verschuilen of rusten de vissen, onder een sluier die de bak leesbaar houdt.
- **Soorten**: vissen, ongewervelden, koralen en planten komen uit de [ReefTank-catalogus](https://github.com/Elwinmage/reeftank-catalog), die de integratie downloadt en bijhoudt. De editor toont ze met een miniatuur; een naam die niet in de catalogus staat, zwemt als een algemene vis.

### Voederen (Feeding)

<img src="../img/aquarium/editor_feeding.png"/>

De entiteiten die een voederbeurt vastleggen, en waar het voer valt.

- **Voederpunten**: een apparaat of entiteit van het tabblad **Devices** kan een voederpunt zijn, waar de vissen samenkomen. Maakt u er een van een voederautomaat, dan wordt ook zijn voederentiteit aan de bronnen toegevoegd en het punt eraan gekoppeld; elke bron toont haar punten.

### Bewaking (Monitoring)

<img src="../img/aquarium/editor_monitoring.png"/>

De entiteiten voor pH, ORP, CO2 in de ruimte en KH-tests, wat op een kalibratie wijst, de alarmdrempels, en de toestand van de bewaking.

De alarmen vergelijken de bak met zijn eigen recente geschiedenis.

## Renderniveaus

Elk aquarium wordt op een van drie niveaus weergegeven; een kaart kan het verlagen, bijvoorbeeld op een trage wandtablet:

| Niveau                | Toont                               |
| --------------------- | ----------------------------------- |
| **Static** (`static`) | afbeelding, apparaten en entiteiten |
| **Light** (`light`)   | plus de kleur van de lampen         |
| **Full** (`full`)     | plus vissen en koralen              |

Een foto van de technische ruimte met live apparaten erop is een prima `static`-aquarium.

## In House View

[House View](https://github.com/Elwinmage/ha-house-view-component) tekent uw huis in 3D op het dashboard. De aquariumweergave krijgt er haar plaats, op de bak: een zone ter grootte van het aquarium toont de weergave live, met bewegende vissen, en een tik opent ze in een venster. In deze kaart hoeft u niets in te stellen: de zone voegt u toe in de editor van House View (_Clickable zones_ → _Add an aquarium_), die uw aquaria zelf vindt.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="House View demo" width="300"/></a>

De volledige handleiding (scène-editor, entiteiten, diensten, catalogus) staat in de [ReefTank-README](https://github.com/Elwinmage/ha-reeftank-component).
