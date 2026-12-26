[← Terug naar de hoofdpagina](README.nl.md)

# Chihiros-doseerpompen

De kaart tekent de Chihiros-doseerpompen (2 en 4 koppen) zoals een Reefdoser EVO: de pomp, een fles per kop met zijn niveau en het aantal dagen dat hij meegaat, de dagcirkel (vandaag gedoseerd / dagdosis) en de wachtrij van de doses die vandaag nog komen.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Wat nodig is

| Integratie                                                                                                                                         | Rol                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Stuurt de pomp via Bluetooth aan: schema's, handmatige doses, tellers, reservoirs, kalibratie                                                                     |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Onderscheidt de koppen voor de kaart en voegt toe wat de pomp niet heeft: het supplement van een kop, zijn **geassisteerde dosering** en zijn **onderhoudstaken** |

De chihiros-integratie wordt gebruikt zoals ze is, er wordt niets van gevraagd: bij welke kop een entiteit hoort staat alleen in haar unieke id, die een kaart niet kan lezen. ReefTank publiceert de indeling van de entiteiten van de pomp, kop per kop (sensor `doser_heads`, op het apparaat van de pomp). Zonder ReefTank meldt de kaart dat in plaats van de pomp te tekenen, met een knop om het via HACS te installeren en een om de integratie toe te voegen; is ReefTank geladen maar heeft het de pomp nog niet ingedeeld (oudere versie, pomp gevonden vóór een herlaadbeurt), dan opent een knop de integratie.

Zodra het een pomp aanstuurt, downloadt ReefTank de **watertests**, **parameters** en **supplementen** van de [ReefTech-catalogus](https://github.com/Elwinmage/reeftech-catalog) en houdt ze bij (een apparaat _ReefTank dosing catalog_, met een update-entiteit per sectie, een schakelaar voor automatische updates en een knop _Nu bijwerken_): de tests die de geassisteerde dosering aanbiedt, hun afleestabellen, de doelen en toleranties van de parameters. Vóór de eerste download, of offline, wordt de met ReefTank meegeleverde versie gebruikt.

Beide chihiros-integraties werken, welke ook geïnstalleerd is: die van TheMicDiet (een dienst `set_dosing_schedule`; vóór 2.0.0 entiteiten van de schema-editor) en die van SH1FT-W (een dienst `set_dosing_program`; alleen de oudere 4-kanaals pompen `DYDOSE`). ReefTank leest en schrijft elk op zijn eigen manier en geeft de kaart dezelfde indeling en hetzelfde programma. De integratie van SH1FT-W heeft geen 24-uursprogramma, neemt één aangepaste periode en kalibreert met haar actie `chihiros.calibrate_pump`.

De pomp wordt herkend aan fabrikant en model (`Chihiros` / `Dosing Pump`); lampen, roerders en verwarmers van dezelfde integratie worden overgeslagen. De weergave volgt het aantal koppen dat in de chihiros-integratie is ingesteld (Configureren): 2 of 4 (8 wordt voorlopig als 4 getekend).

## De weergave

### 1. De pomp

- **⚙**: de kalibratie. _Pomp kalibreren_ opent een Home Assistant-reparatie (bel, of Instellingen > Systeem > Reparaties) die de wizard van de fabrikantapp voor een kop doorloopt. De kalibratietaak van de kop wordt daarna vanzelf als gedaan gemarkeerd.
- **🔧**: de onderhoudstaken van de pomp (oranje als er een nadert, knipperend bij achterstand).

### 2. Een kop

- **Cirkel**: vandaag gedoseerd tegenover de dagdosis. Tikken: kopconfiguratie; vasthouden: schema aan/uit.
- **Beker**: een handmatige dosis van het in het venster ingestelde volume.
- **Fles**: het supplement van de kop, zijn niveau en het aantal dagen dat het meegaat. Tikken: het supplement, gekozen in de supplementencatalogus zoals op een ReefDose (afbeelding, merk, maten); daarna zet een knop per maat de reservoirgrootte van de integratie en markeert de fles als vol. Later opent tikken het reservoir (grootte, inhoud, bijgevuld, resterende dagen, totaal gedoseerd, laatste kalibratie).

### 3. Kopconfiguratie

- **Schema**: de editor van de ReefDose — enkel, 24 uur, timer, aangepast, de dagen — met de types en het aantal doses of periodes dat de integratie van de kop aanneemt. _Opslaan_ stuurt het via ReefTank naar de pomp (`reeftank.doser_schedule`), daarvoor bereikt niets de pomp.
- **Programma ingesteld in de Chihiros-app**: de pomp kan het niet teruggeven, dus de kaart kent het niet. Zolang er geen hele dag is gezien, toont de cirkel wat gedoseerd is zonder doel; daarna schat ReefTank het programma uit de doses die de pomp telt (volume, tijden tot op ongeveer 5 minuten, alleen de dagen waarop een dosis is gezien; een handmatige dosis uit de app telt mee), voor de cirkel, de wachtrij en de editor. _Opslaan_ vervangt het programma van de app: controleer eerst de dagen en volumes en wijzig het daarna niet meer in de app.
- **Geassisteerde dosering**: zoals op een ReefDose (zie [geassisteerde dosering](reefdose.nl.md)): ReefTank stelt een dagdosis voor op basis van uw tests, vastgelegd in het aquarium waarop de pomp staat (of het enige aquarium), afgelezen met een test uit de catalogus of ingetypt. Toepassen schrijft de dagdosis (of herschaalt de timerdoses) en slaat het schema op. De tests zijn die van het aquarium: er daar een corrigeren of verwijderen volstaat.

  Van de watertest tot de pomp: KH door titratie, jodium met een kleurenkaart, daarna met [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), die het flesje in plaats van het oog afleest en de waarde doorstuurt (voorbeeldwaarden):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Geassisteerd doseren op een ReefDose, een Reefdoser EVO en een Chihiros-pomp"/>

### 4. Wachtrij

De doses die vandaag nog komen, uit de programma's enkel, 24 uur en timer van de koppen waarvan het schema loopt (een aangepast programma verdeelt de pomp zelf: het wordt niet getoond).

## Onderhoudstaken (ReefTank)

| Taak                  | Standaard | Bereik                                            |
| --------------------- | --------- | ------------------------------------------------- |
| Kalibratie van de kop | 4 weken   | 1 tot 26 weken — vanzelf gedaan na een kalibratie |
| Slang vervangen       | 6 maanden | 1 tot 24 maanden                                  |

## Vertaalsleutels

De kaart en ReefTank vinden de entiteiten van de chihiros-integratie via hun vertaalsleutels. `scripts/check_third_party.py` controleert ze bij elke commit en elke week tegen haar repository (workflow _Third-party translations_, die een pull request opent als een sleutel upstream hernoemd is).
