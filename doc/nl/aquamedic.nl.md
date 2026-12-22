[← Terug naar de hoofdpagina](README.nl.md)

# Aqua Medic

Aqua Medic met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/9Gh4YE6Ck9g/0.jpg)](https://www.youtube.com/watch?v=9Gh4YE6Ck9g)

Weergaven voor de pompen van [ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component):

| Apparaat                              | Weergave van de kaart     |
| ------------------------------------- | ------------------------- |
| EcoDrift / SmartDrift (stromingspomp) | `aquamedic-smartdrift`    |
| DC Runner (opvoerpomp)                | `aquamedic-dcrunner`      |
| DC Runner (skimmerpomp)               | `aquamedic-dcskimmer`     |
| Reefdoser EVO 1 (doseerpomp)          | `aquamedic-reefdoserevo1` |
| Reefdoser EVO 3 (doseerpomp)          | `aquamedic-reefdoserevo3` |
| Reefdoser EVO 5 (doseerpomp)          | `aquamedic-reefdoserevo5` |

<p align="center">
<img src="../img/aquamedic/smartdrift.png" width="30%"/>
<img src="../img/aquamedic/dcrunner.png" width="30%"/>
<img src="../img/aquamedic/dcskimmer.png" width="30%"/>
</p>

De opvoerpomp en de skimmerpomp zijn dezelfde hardware: de kaart toont een rolkiezer totdat
de keuzelijst **Pomprol** van de integratie is ingesteld, en schakelt daarna vanzelf naar de
juiste weergave.

<img src="../img/aquamedic/role_picker.png"/>

## Wat de weergave toont

De kaart is verdeeld in 4 zones:

1. Bovenste strook
2. Storingen
3. Snelheid
4. Programma met tijdvakken

<img src="../img/aquamedic/aquamedic_zones.png"/>

## Bovenste strook

<img src="../img/aquamedic/zone_1.png"/>

Voeding, voederpauze, timer en 0-10V-sturing, elk met één klik om te schakelen; het tandwiel
opent de instellingen (alle entiteiten van de pomp, haar rol en haar storingssensoren). Een
SmartDrift heeft bovendien de schakelaar puls / getij en haar golfmodus (klik: more-info).

## Storingen

<img src="../img/aquamedic/zone_2.png"/>

Een knipperende regel noemt de storingen die de pomp meldt (droogloop, geblokkeerde rotor,
oververhitting…). Er wordt niets getekend zolang de pomp in orde is.

## Snelheid

<img src="../img/aquamedic/zone_3.png"/>

Een ring op de afbeelding en een schuifregelaar eronder (motorsnelheid bij een DC Runner,
debiet bij een SmartDrift, die ook een regelaar voor de golffrequentie krijgt). Bij een
SmartDrift past de ring op de voorkap van de pomp, met het getal in het midden. Beide
verdwijnen als de pomp via haar 0-10V-ingang wordt gestuurd, omdat de integratie de snelheid
dan vergrendelt. De schuifregelaar houdt na het loslaten zijn nieuwe waarde tot de pomp die
meldt.

## Programma met tijdvakken

<img src="../img/aquamedic/zone_4.png"/>

De dag van 00:00 tot 24:00, met één blok per tijdvak: de hoogte is de geprogrammeerde
snelheid, een voederpauze is een stippellijn over de volle hoogte, een stop een dunne streep
op de basislijn. Een rode cursor geeft het huidige uur aan. De grafiek is gedimd zolang de
timer uit staat, omdat de pomp het programma dan negeert.

## Animaties

De afbeelding toont wat de pomp doet:

- **SmartDrift / EcoDrift**: vier golvende stralen waaieren uit de voorkant van de pomp. Ze
  zwellen aan op het ritme van de golffrequentie en blijven gelijkmatig bij constante
  stroming.
- **DC Runner**: water wordt in de inlaat gezogen en door de uitlaat omhoog geduwd.
- **DC Skimmer**: de schuimende afbeelding terwijl de pomp draait, de stilstaande als ze uit
  staat of door de voederpauze wordt vastgehouden; banden stijgen op in de reactiekamer,
  sneller naarmate de motorsnelheid hoger is, en belletjes spatten uiteen in de
  opvangbeker. Er is geen toestand "beker vol": de firmware van Aqua Medic detecteert die
  niet.

Het water beweegt sneller naarmate de snelheid stijgt. Er wordt niets getekend als de pomp uit
staat, door de voederpauze wordt vastgehouden of op 0 % staat.

## Het programma bewerken

<img src="../img/aquamedic/schedule_editor.png"/>

Klik op de grafiek (of houd het timerpictogram ingedrukt) om de editor te openen: één rij per
tijdvak met begin, einde, modus en waarde (snelheid in %, of minuten voor een voederpauze),
plus frequentie en getij bij een SmartDrift. Tijdvakken kunnen worden toegevoegd en
verwijderd. **Save** herschrijft het hele programma van de pomp via de dienst
`aquamedic.set_schedule`; **Cancel** wijzigt niets.

De editor bewaakt wat de pomp aanvaardt: tijdvakken mogen elkaar niet overlappen en niet over
middernacht gaan (voer een nacht in als twee tijdvakken), een tijdvak van een DC Runner draait
op 30 % of meer, een voederpauze duurt 1 tot 60 minuten, en een pomp bewaart 48 tijdvakken.

> [!NOTE]
> Het programma vereist ha-aquamedic-component met de sensor `schedule`. Bij een oudere versie
> wordt de grafiek gewoon niet getekend.

> [!NOTE]
> Een DC Runner met de oude firmware (snelheid met de naam `flow`, geen timer) gebruikt dezelfde
> weergaven: de elementen die ontbreken zijn verborgen.

## Reefdoser EVO 1 / EVO 3 / EVO 5

De Reefdoser EVO met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/NVk8CmkF0Xc/0.jpg)](https://www.youtube.com/watch?v=NVk8CmkF0Xc)

<p align="center">
<img src="../img/aquamedic/reefdoser_evo5.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo3.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo1.png" width="32%"/>
</p>

De doseerpompen worden getekend zoals een [ReefDose](reefdose.nl.md): één fles per kop, met een slang in de
kleur van de kop verbonden met de aansluitingen van die kop, en rechts de doses die vandaag nog
komen.

> [!IMPORTANT]
> De pomp weet niet wat ze doseert en telt geen doses. Het supplement, de fles en de voorraad
> van elke kop worden bijgehouden door ha-aquamedic-component (vereist een versie met de
> supplementencatalogus): elke minuut trekt die van elke fles af wat de dosistabel had gepland.
> De supplementen komen uit dezelfde catalogus als bij de ReefDose, dus de flessen verschijnen
> ook zonder de redsea-integratie.

- **Cirkel op elke rotor**: het vandaag gedoseerde volume tegenover het dagvolume, en het aantal
  toegediende doses tegenover de doses van de dag (gepland, niet gemeten). Grijs als het schema
  van het kanaal of de pomp uit staat. Klik: kopconfiguratie; vasthouden: schema van het kanaal
  aan/uit.
- **Hand naast de cirkel**: het kanaal handmatig laten draaien. Klik: een venster met de
  schakelaar; vasthouden: meteen schakelen. Ze knippert terwijl de pomp draait; zet haar uit
  als u klaar bent.
- **Fles**: klik op de lege fles om het supplement in de catalogus te kiezen, en daarna de maat;
  klik op een fles om het niveau in te stellen of het supplement te verwijderen. De balk langs
  de fles is het niveau, met de resterende dagen; de fles waarschuwt als de resterende dagen
  onder de drempel **Stock alert** van de pomp (tandwiel) zakken.
- **Wachtrij**: de doses die vandaag nog komen, in de kleuren van de koppen.

<img src="../img/aquamedic/reefdoser_head_configuration.png" width="60%"/>

De kopconfiguratie bevat de schakelaar van het schema en het interval van het kanaal (het aantal
dagen dat tussen twee doseerdagen wordt overgeslagen), het handmatig draaien, de kalibratie (de
EVO kalibreert één kanaal tegelijk: kanaal, hoeveelheid, kalibratieschakelaar, gemeten tijd) en
de **dosistabel**: tot 24 doses, elk met een tijd en een geheel aantal mL. **Save schedule**
herschrijft de tabel van het kanaal via `aquamedic.set_doser_schedule`.

> [!NOTE]
> Met een interval doseert de pomp één dag op interval + 1, op dagen die ze zelf kiest: het
> volume dat van de fles wordt afgetrokken is over alle dagen gespreid.

### Geassisteerde dosering

Net als een kop van een ReefDose kan een kanaal zijn dagdosis voorstellen op basis van uw
testresultaten ([ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component)): kies **Assisted dosing** in de keuzelijst voor de
doseerregeling van de kopconfiguratie en open daarna **Assisted dosing**. Het venster, de
instellingen en de testgeschiedenis zijn die van de
[ReefDose](reefdose.nl.md#doseerregeling). Een test die in het ReefTank-aquarium van de pomp wordt vastgelegd, bereikt het
kanaal meteen. Een toegepaste dosis herschaalt de dosistabel op haar tijden, in hele mL.

Van de watertest tot de pomp: KH door titratie, jodium met een kleurenkaart, daarna met [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), die het flesje in plaats van het oog afleest en de waarde doorstuurt (voorbeeldwaarden):

<img src="../img/demo/assisted-dosing.webp" width="800" alt="Geassisteerd doseren op een ReefDose, een Reefdoser EVO en een Chihiros-pomp"/>

## Indeling

Elke weergave heeft haar eigen kader en haar eigen plaatsing, in de constanten `PICTURE` en
`LAYOUT` van haar mapping (`dcrunner.mapping.ts`, `dcskimmer.mapping.ts`,
`smartdrift.mapping.ts`): waar de afbeelding staat, het midden van elk pictogram, het midden en
de grootte van de snelheidsring. Punten op de afbeelding worden in procenten van de afbeelding
opgegeven, dus ze bewegen mee als u de afbeelding verkleint, vergroot of verplaatst. Zoals elk
element kunnen ze ook vanuit de configuratie van de kaart worden overschreven.

---

[← Terug naar de hoofdpagina](README.nl.md)
