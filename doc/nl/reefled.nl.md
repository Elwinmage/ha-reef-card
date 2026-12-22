[← Terug naar de hoofdpagina](README.nl.md)

# ReefLed

ReefLed met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/pA49z8QjTN4/0.jpg)](https://www.youtube.com/watch?v=pA49z8QjTN4)

ReefLed **G1** (RSLED50, RSLED90, RSLED160) en **G2** (RSLED60, RSLED115,
RSLED170) worden ondersteund, net als [virtuele leds](#virtuele-led).

> [!NOTE]
> Alleen de G1 is op echte lampen gevalideerd. De G2 is geïmplementeerd en zou moeten
> werken, maar is nog niet getest: feedback is welkom.

<p align="center">
<img src="../img/rsled/rsled_g1.png" width="45%"/>
<img src="../img/rsled/rsled_g2.png" width="45%"/>
</p>

## De weergave

De kaart is verdeeld in 7 zones:

1. Hemel
2. Linkerkant
3. Rechterkant
4. Lichtbundel
5. Schuifregelaars
6. Groep en weer
7. Berichten

<img src="../img/rsled/rsled_zones.png"/>

## Hemel

<img src="../img/rsled/zone_1.png"/>

De baan van de zon tussen de eerste opkomst en de laatste ondergang van het programma
van vandaag (kanalen wit en blauw), met beide tijden aan de uiteinden van de boog. 's
Nachts kleurt de hemel violet, zoals de maanled van de lamp: de maan beweegt van de
ondergang naar de volgende opkomst en toont de huidige fase (`todays_moon_day`). Tik op
de modus in het midden om die te wijzigen (auto, manual, timer). Zijn er wolken
geprogrammeerd, dan staat er een wolkje naast de modus; terwijl ze voorbijtrekken
drijven ze voor de zon.
In de handmatige modus met een duur (`Manual Duration` boven 0) telt de resterende tijd
af op de rechterkant van de lamp, onder haar pictogrammen, met een zandloper; tik erop
om de duur te wijzigen.

## Linkerkant

<img src="../img/rsled/zone_2.png"/>

Aan/uit, onderhoud, configuratie, batterij en wifi.

De naam van de lamp (die uit Home Assistant) staat linksboven op de lamp, tussen de
ventilatieopeningen en de pictogrammen. Een lange naam wordt kleiner gezet en daarna
afgekapt (de volledige naam verschijnt als u de muis erboven houdt).

## Rechterkant

<img src="../img/rsled/zone_3.png"/>

Identificeren (de lamp knippert, en de lichtbundel op de kaart ook, gedurende 10 s),
maanfase en acclimatisatie.
Maan en acclimatisatie openen hun instellingen. Terwijl een acclimatisatie loopt, staan
de resterende dagen en de huidige intensiteit ernaast.

## Lichtbundel

<img src="../img/rsled/zone_4.png"/>

De kleur en de dekking volgen het licht dat op dat moment wordt geproduceerd (kanalen
wit, blauw en maan). Bij 0 % intensiteit, of met de lamp uit, is er geen bundel en is de
lens grijs. Hij toont de huidige intensiteit, de naam van het programma van vandaag en
een grafiek ervan (wit, blauw en maan), met een rode markering op het huidige uur, dat
onder de grafiek staat. In de GPS-weermodus volgt de tijd op de plaats van het weer
tussen haakjes: het moment van de dag daar dat het programma afspeelt (09:04 in
Frankrijk kan 04:04 op de Malediven zijn als de zonsopkomst op de bak is verankerd).
Buiten de automatische modus is de grafiek gedimd. Bij een G2 toont de grafiek de
intensiteit, met een lijn in de kleur van de kleurtemperatuur (geel als ze warm is,
blauw als ze koud is) en de waarde van elke kleurzone.
Tik op de bundel om het programma te bewerken. De wolken van de dag verschijnen als een
verticale band over hun tijdvak, donkerder naarmate ze sterker zijn (Low, Medium, High);
zo ook in de grafiek van de editor en in de weerweek.

## Schuifregelaars

<img src="../img/rsled/zone_5.png"/>

Links gegroepeerd: intensiteit, kleurtemperatuur en maan.
Intensiteit en kleur bedienen het licht `kelvin_intensity`, de maanregelaar het licht
`moon`; er wordt één opdracht verstuurd als u loslaat. Bij een G1 wisselt de kleine
schakelaar **K | W/B** erboven intensiteit en kleur om met de kanalen wit en blauw; de
browser onthoudt de keuze per lamp. Een G2 regelt haar kleur alleen via kelvin en
intensiteit en heeft die schakelaar dus niet.

## Groep en weer

<img src="../img/rsled/zone_6.png"/>

Bij een lamp van een groep staan hier de lampen van haar groep (zie
[Virtuele led](#virtuele-led)): tik erop om haar kaart te tonen. Eronder staat het weerpictogram, dat
oplicht zolang de lamp het weer volgt.

## Berichten

<img src="../img/rsled/zone_7.png"/>

Laatste bericht en laatste alarm onder de lichtbundel.

## Gespreide zonsopkomst

<img src="../img/rsled/staggered_sunrise.png"/>

Begint de lamp haar dag later (haar `Sunrise offset`, ingesteld door een groep of met de
hand), dan speelt de hemel het programma met die vertraging af: stand van de zon, op- en
ondergangstijden, wolken. Een label onder de opkomsttijd ("+15 min") opent de instelling
van de vertraging, die ook in het configuratievenster staat (alleen voor lampen die op
`/offset` antwoorden).

## Weerprogramma

<img src="../img/rsled/rsled_weather.png" width="300"/>

Met het weerprogramma van ha-reefbeat-component heeft de programma-editor een schakelaar
**GPS weather mode**, en rechtsonder verschijnt een weerpictogram
(`mdi:weather-partly-cloudy`), dat oplicht zolang de lamp het weer volgt en blauw is
terwijl er een weerweek naar de lamp wordt geschreven. Het is alleen ter informatie: de
modus kiest u in de programma-editor.

Staat de modus aan, dan maakt de puntentabel plaats voor de instellingen: de plaats
(getypt als `lat, lon`, geplakt als kaartlink, op naam gezocht — "Maldives",
"Fakarava"… — waarna de kaart erheen gaat, of gekozen op de kaart van Home Assistant als
die beschikbaar is), de periode (de voorspelling voor volgende week of het gemeten weer
van vorige week), hoe vaak het weer wordt opgehaald (3 tot 15 dagen), hoe de dag van de
plaats op de bak wordt gelegd (volgens de klok van de plaats, verankerd op een
zonsopkomst- of zonsondergangstijd, of uitgerekt tussen beide), de minimale en maximale
intensiteit en de wolken. Elke wijziging is meteen te zien: de grafiek toont de dag die
het weer zou opleveren, en de week staat dag per dag opgesomd (de zon op de bak, de
tijden van de plaats zelf als u de muis erboven houdt, de zonneschijn, de bewolking met
de wolken van de lamp en de hoogste intensiteit); een dag uit de lijst verschijnt in de
grafiek. Er wordt niets geschreven vóór **Save**: de editor toont "Saving the
settings…", daarna "Settings saved" zodra de integratie de instellingen en de modus
heeft opgeslagen en de week heeft gemaakt, en sluit; de week wordt meteen daarna op de
achtergrond naar de lamp geschreven. **Cancel** wijzigt niets.

De kleuren van de weerdagen kiest u zelf: met de modus aan toont de grafiek de tijdvakken
van de dag en kan alleen hun kleur worden gewijzigd. De ingestelde kleuren worden die van
de getoonde weerdag, of van elke dag met _All days_, in plaats van de kleuren van het
eigen programma van de lamp; ze worden samen met de andere instellingen getoond en
opgeslagen.

Zet u de modus uit bij een lamp die het weer volgt, dan toont de editor het bewaarde eigen
programma van de lamp, om te bewerken: **Save** zet het terug (met de bewerkte dag, als er
een is). Een instelling die buiten de kaart is gewijzigd (entiteiten van Home Assistant,
automatiseringen) verschijnt binnen een seconde, en de lamp wordt 30 s na de laatste
wijziging beschreven.

## Virtuele led

<img src="../img/rsled/rsled_virtual.png" width="300"/>

Een virtuele led stuurt meerdere lampen als één lamp aan. Ze toont dezelfde weergave als een echte
lamp: die van de G2 zodra een van haar lampen een G2 is (de groep wordt dan alleen via
kelvin en intensiteit gestuurd), die van de G1 als al haar lampen G1 zijn (met de
schakelaar **K | W/B**). Een virtuele led heeft geen batterij, wifi of berichten;
in plaats daarvan staan haar lampen rechtsonder, elk met een miniatuur van haar
generatie. Tik op een lamp om haar eigen kaart te tonen (de terugknop keert terug naar de
virtuele led).

Een virtuele led is een groep, zoals de "gegroepeerde" leds van de ReefBeat-app: wat u op
haar of op een van haar lampen instelt (modus, handmatige kleur, timer, programma's,
acclimatisatie, maanfase, weermodus) geldt voor elke lamp van de groep. Een lamp van een
groep toont ook de lampen van haar groep, met zichzelf rood omcirkeld. Bij een gespreide
zonsopkomst staat de vertraging van elke lamp onder haar naam (+0 min, +10 min…). Is een
lamp van de groep niet beschikbaar, dan weigert de integratie de wijziging en noemt ze de
lamp: er wordt niets verstuurd, zodat de groep gelijk blijft.

Het getoonde programma wordt van de eerste lamp van de groep gelezen (een G1-programma
wordt in de G2-weergave in kelvin getoond). **Save** schrijft het bewerkte programma naar
elke lamp, in haar eigen formaat: wit/blauw voor een G1 (omgezet met de tabel van haar
model), `color`-punten voor een G2. De schrijfopdrachten worden gespreid, omdat een lamp
traag antwoordt op een opdracht die te snel volgt: ondertussen toont de editor de
voortgang ("Sending the program to the lamps… 3/14").

> [!NOTE]
> De lijst van de lampen vereist ha-reefbeat-component met de sensor `linked_leds`.
> Zonder die sensor kiest de kaart de G2-weergave als de virtuele led geen witte en
> blauwe lichten heeft, en schrijft ze de programma's naar de virtuele led zelf.

## Programma-editor

<img src="../img/rsled/rsled_program_editor.png" width="400"/>

Tik op de lichtbundel om een dagprogramma te bewerken: bovenaan de grafiek, eronder de
punten van het gekozen kanaal (tijd, intensiteit en, bij een G2, kleurtemperatuur). Punten
kunnen ook in de grafiek worden versleept. Bij een G1 bewerkt de schakelaar **W/B | K** van
de editor het programma ofwel per kanaal, ofwel als intensiteit + kleurtemperatuur; het
wordt altijd als wit/blauw opgeslagen. De omzetting gebeurt door de integratie
(`redsea.led_convert`: de tabel van het model en de optie voor intensiteitscompensatie),
met een lokale terugvaloplossing voor oudere versies van de integratie. De eerste en de
laatste rij zijn de opkomst en de ondergang van het kanaal: hun intensiteit blijft 0 %.
**Save** verstuurt het programma van de getoonde dag, of van elke dag met _All days_.

### Cloudbibliotheek

<img src="../img/rsled/library.png"/>

Is de lamp aan een ReefBeat-cloudaccount gekoppeld (de cloudvermelding van de integratie),
dan biedt de editor de programma's van die bibliotheek aan, zoals de ReefBeat-app ze bewaart
(G1: per aquarium; G2: per account, in hun eigen bibliotheek): kies er een om het te laden
(een G1-programma wordt op een G2 in kelvin getoond, een G2-programma wordt op een G1 in
kelvin bewerkt en als wit/blauw opgeslagen). Slaat u het ongewijzigd op, dan krijgt de lamp
de naam en de wolken ervan, zoals met de ReefBeat-app.

De programma's staan in twee groepen: die van Red Sea (12K, 15K, 18K, 20K, 23K en RS
Accelerated Growth op een G1; 15K, 23K, Shallow Reef en Deep Reef, ingebouwd in de app, op
een G2) en de uwe. Zoals in de app kan een Red Sea-programma worden geladen, maar niet
bijgewerkt of verwijderd; een van de uwe kan worden verwijderd (🗑, na bevestiging).

Een bewerkt programma wordt in de bibliotheek opgeslagen voordat het naar de lamp wordt
gestuurd: de kaart vraagt om een naam, standaard `prog-YYYYMMDDHHMM`. Kwam het van een van
uw programma's, dan is de naam die van dat programma en kiest u tussen **Update** (het
programma in de bibliotheek wordt vervangen) en **Save as new**. Een virtuele led gebruikt
de bibliotheek van haar eerste gekoppelde lamp.

> [!NOTE]
> De bibliotheek vereist ha-reefbeat-component met de diensten `redsea.led_library`,
> `redsea.led_library_save` en `redsea.led_library_delete`.

> [!NOTE]
> De lamp bewaart haar programma's op een weektijdlijn (dag N begint op
> (N - 1) × 1440 min); de kaart toont en bewerkt elke dag op zijn eigen 24 uur.
> Een G2 bewaart haar programma als `color`-punten `{t, i1, k1, i2, k2}` (een in- en een
> uitwaarde per punt) plus de maan, met haar wolken op `/clouds/<day>` zoals een G1. De
> kaart leest en schrijft dat formaat; ze leest het programma ook zoals de G1-parser van
> de app het ziet (wit = intensiteiten, blauw = kleurtemperaturen).

> [!NOTE]
> De voortgang van de acclimatisatie vereist ha-reefbeat-component met de sensoren
> `acclimation_remaining_days` en `acclimation_current_intensity_factor`. Met de sensor
> `current_program` toont de lichtbundel de naam van het programma dat de lamp zegt uit te
> voeren.

---

[← Terug naar de hoofdpagina](README.nl.md)
