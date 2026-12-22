[← Terug naar de hoofdpagina](README.nl.md)

# ReefWave

ReefWave met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/sYVeE0zV3eo/0.jpg)](https://www.youtube.com/watch?v=sYVeE0zV3eo)

ReefWave **RSWAVE25** en **RSWAVE45** worden ondersteund.

<img src="../img/rswave/rswave.png"/>

> [!IMPORTANT]
> ReefWave-pompen zijn afhankelijker van de ReefBeat-cloud dan de andere apparaten:
> lees eerst [dit](https://github.com/Elwinmage/ha-reefbeat-component/blob/main/doc/en/reefwave.md#reefwave). Is er in ha-reefbeat-component een cloudaccount gekoppeld, dan
> werkt de kaart met de golvenbibliotheek en de groepen van de ReefBeat-app, en blijven
> beide gelijk. Zonder account, zie [Zonder cloudaccount](#zonder-cloudaccount).

## De weergave

De kaart is verdeeld in 7 zones:

1. Berichten
2. Montageclips
3. Ledstrook
4. Eindkap
5. Stroming
6. Groep
7. Dagprogramma

<img src="../img/rswave/rswave_zones.png"/>

## Berichten

<img src="../img/rswave/zone_1.png"/>

Laatste bericht en laatste alarm, bovenaan.

## Montageclips

<img src="../img/rswave/zone_2.png"/>

Aan/uit, voorbeeld (het oog boven de groene led), onderhoud, instellingen en wifi.

## Ledstrook

<img src="../img/rswave/zone_3.png"/>

De modus van de pomp, in lichtwit (tik erop voor het more-info-venster), met de naam van
de pomp eronder.

## Eindkap

<img src="../img/rswave/zone_4.png"/>

De snelheid, als een rode ring op de kap: de voorwaartse intensiteit van de golf die nu
loopt, van het voorbeeld terwijl dat loopt, en 0 als de pomp niet draait (uit, voederen,
onderhoud, geen golf). Pijlen binnenin tonen de richting: → vooruit, ← achteruit, beide
voor een afwisselende golf. Tik op de kap om
[deze pomp in de huidige golf](#deze-pomp-in-de-huidige-golf) in te stellen.

## Stroming

<img src="../img/rswave/zone_5.png"/>

Onder de pomp beweegt water met die snelheid: naar links bij een voorwaartse golf, naar
rechts bij een achterwaartse, heen en weer bij een afwisselende. Er wordt niets getekend
zolang de pomp stilstaat.

## Groep

<img src="../img/rswave/zone_6.png"/>

De pompen van de groep op een rij, elk met miniatuur en naam, in de volgorde van de groep.
De pomp van de kaart is omcirkeld; tik op een andere om haar kaart te tonen. Een pomp die
Home Assistant niet kan bereiken is grijs. Voor een alleenstaande pomp wordt niets
getoond.

## Dagprogramma

<img src="../img/rswave/zone_7.png"/>

De dag van 00:00 tot 24:00, met één blok per tijdvak in de kleur van het golftype: de
voorwaartse intensiteit komt boven de middellijn uit, de achterwaartse eronder. Een
tijdvak "geen golf" is een stippellijn. De legenda van de types (pictogram en naam) staat
onder de grafiek, en een rode cursor geeft het huidige uur aan. Tik op de grafiek om het
programma te bewerken; de knop **Waves** erboven opent de bibliotheek.

Golftypes: Uniform, Random, Regular, Step, Surface en No wave, met de pictogrammen van de
ReefBeat-app.

## Programma-editor

<img src="../img/rswave/program_editor.png"/>

Tik op het dagprogramma: bovenaan de grafiek van het ontwerp, daarna één rij per tijdvak met
begin, einde, de uit de bibliotheek gekozen golf, haar type, haar richting en de
intensiteiten van deze pomp. Tijdvakken kunnen worden toegevoegd en verwijderd; **Save**
schrijft het programma, **Cancel** wijzigt niets.

- Het programma wordt naar **elke pomp van de groep** geschreven, elk met haar eigen
  intensiteiten. Is een pomp van de groep niet beschikbaar, dan is opslaan geblokkeerd,
  zoals in de ReefBeat-app: de groep blijft gelijk.
- Het programma begint om 00:00, twee tijdvakken kunnen niet op hetzelfde moment beginnen,
  en elk tijdvak heeft een golf nodig.
- Onder de groepsnotitie staat een knop om de pomp met de ReefWaves van haar aquarium te
  groeperen (**Group with the aquarium's ReefWaves**) of uit de groep te halen (**Ungroup
  this pump**). Bij een groep wijzigt u de volgorde van de pompen door te slepen, of met de
  pijlen ‹ ›.
- Onder de tabel toont de golfzone de bibliotheek op de golf van het huidige tijdvak; het
  potlood van een rij, of het kiezen van een golf, toont die golf.

## Golvenbibliotheek

<img src="../img/rswave/library.png"/>

De knop **Waves** toont de golven van het aquarium, zoals de ReefBeat-app ze bewaart: die van
Red Sea en de uwe, elk met de pompen die ze gebruiken. Kiest u een golf, dan verschijnen haar
instellingen:

- haar **type**, gekozen uit de pictogrammen;
- haar **vorm**: voorwaartse en achterwaartse tijden (min), pulsduur (s) en stappen, voor
  zover het type ze gebruikt. De vorm geldt voor elke pomp die de golf gebruikt;
- de voorwaartse en achterwaartse intensiteiten van **deze pomp**, en of ze met de groep
  gesynchroniseerd is.

Daarna schrijft **Update the wave** de golf (de programma's die ze gebruiken worden opnieuw
geschreven), vraagt **Create a new wave** om een naam en voegt een kopie met deze
instellingen toe, en verwijdert **Delete** een golf die geen enkel programma gebruikt. Een
Red Sea-golf kan alleen worden gekopieerd.

**Preview on this pump**: kies de richting en de duur (1 tot 10 min), en dan **Preview**; de
pomp voert de golf uit en keert daarna terug naar haar programma. **Stop preview** beëindigt
het meteen.

## Deze pomp in de huidige golf

<img src="../img/rswave/pump_settings.png"/>

Tik op de eindkap om de richting en de voorwaartse / achterwaartse intensiteiten van deze
pomp in de nu lopende golf te wijzigen. Alleen deze pomp verandert: de andere pompen van de
groep houden hun eigen richting en intensiteiten, want in de ReefBeat-app kan elke pomp van
een groep een golf op haar eigen manier uitvoeren.

## Instellingen

<img src="../img/rswave/dialog_config.png"/>

Het tandwiel opent de instellingen van de pomp: de golf die nu loopt (type, richting,
intensiteiten, tijden, stappen), de onderhoudsschakelaar, `Shortcut OFF delay`, `Grouped
with the aquarium`, en de acties van het apparaat (verversen, herstarten, firmware
bijwerken).

## Voorbeeld

<img src="../img/rswave/dialog_preview.png"/>

Het oog, boven de groene led van de clip, opent het voorbeeld van de pomp: de
onderhoudsschakelaar (ook in de instellingen), de golf om uit te proberen (type, richting,
intensiteiten, tijden, stap, duur van de golf en van het voorbeeld) en de knoppen van de
integratie (starten, stoppen, overnemen van de huidige golf, opslaan). Het opent ook bij een
pomp die uit staat.

## Zonder cloudaccount

De golvenbibliotheek en de groepen staan in de ReefBeat-cloud. Zonder cloudaccount bij de pomp
worden alleen de golven van het huidige programma aangeboden, wordt het programma naar de pomp
zelf geschreven, en kan de bibliotheek niet worden bewerkt.

> [!NOTE]
> De weergave vereist ha-reefbeat-component met het attribuut `schedule` van de sensor
> `wave_type`, de sensor `linked_waves` en de diensten `redsea.wave_*`.

---

[← Terug naar de hoofdpagina](README.nl.md)
