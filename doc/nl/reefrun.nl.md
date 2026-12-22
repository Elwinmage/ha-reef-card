[← Terug naar de hoofdpagina](README.nl.md)

# ReefRun

ReefRun met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/Xxv38OPqiGI/0.jpg)](https://www.youtube.com/watch?v=Xxv38OPqiGI)

De ReefRun-kaart toont de controller en zijn twee pompen zoals ze echt zijn aangesloten,
elk met eigen kabel en leidingen. Pomp 1 staat links op de kaart, pomp 2 rechts: meestal
de opvoerpomp en de DC Skimmer, maar elke aansluiting aanvaardt beide modellen.

<img src="../img/rsrun/rsrun_zones.png"/>

De kaart is verdeeld in 6 zones:

1. Voeding en onderhoudsmodus
2. Batterij en wifi
3. Controller: werkingsmodus, pompknoppen en kalibraties
4. Pomp 1: dagschema, pomphuis met bewegend water, temperatuur
5. Pomp 2: dagschema, pomphuis met bewegend water, temperatuur
6. Laatste bericht en laatste alarm

## Voeding en onderhoudsmodus

<img src="../img/rsrun/zone_1.png" >

<span>De onderhoudsschakelaar <img src="../img/mdi/mdi_account-wrench.png" width="20"/> schakelt naar de onderhoudsmodus.</span>

<img src="../img/rsrun/maintenance.png" >

<span>De aan/uit-schakelaar <img src="../img/mdi/mdi_power-plug.png" width="20"/> zet de dubbele controller aan of uit.</span>

<img src="../img/rsrun/off_mode.png" >

## Configuratie / wifi

<img src="../img/rsrun/zone_2.png"/>

---

<span>Dit pictogram <img src="../img/mdi/battery.png" width="30" /> toont het batterijniveau van de dubbele controller.</span>

<span>Klik op het pictogram <img src="../img/mdi/wifi_icon.png" width="30" /> voor de netwerkinstellingen.</span>

<img src="../img/rsrun/zone_2_dialog_wifi.png"/>

## Controller: werkingsmodus, pompknoppen en kalibraties

<img src="../img/rsrun/zone_3.png"/>

### Instellingen van een pomp

Een klik op <img src="../img/mdi/cog-1.png" width="5%"/> of <img src="../img/mdi/cog-2.png" width="5%"/> opent het configuratievenster van pomp 1 of 2.

<img src="../img/rsrun/zone_3_return_pump.png"/>
<img src="../img/rsrun/zone_3_skimmer.png"/>

> [!CAUTION]
> **Delete pump** zet de instellingen van de pomp terug naar de fabriekswaarden: het
> schema en de sensorregeling gaan verloren. Er wordt altijd om bevestiging gevraagd.

### Instellingen van de sensor

Een klik op <img src="../img/mdi/cog-s.png" width="5%"/> opent het configuratievenster van de sensor.
<img src="../img/rsrun/zone_3_sensor.png"/>

### Pomp starten/pauzeren <img src="../img/mdi/play.png" width="5%"/> / <img src="../img/mdi/pause.png" width="5%"/>

Een klik zet de afzonderlijke pomp aan of uit.

De rode ring toont de huidige snelheid.
<img src="../img/rsrun/speed.png"/>

Om de huidige snelheid te wijzigen houdt u <img src="../img/mdi/play.png" width="5%"/> / <img src="../img/mdi/pause.png" width="5%"/> ingedrukt of klikt u op het schema:

<img src="../img/rsrun/schedule.png"/>

## Toestanden van de pomp

Het pomphuis toont wat het apparaat echt doet, zodat één blik volstaat.
De twee pomptypes hebben niet dezelfde toestanden en worden daarom apart beschreven.

## Pomp 1 en 2

### Opvoerpomp

<img src="../../src/img/redsea/RSRUN/reefrun_return.png" width="30%"/>

Eén afbeelding dient voor elke toestand; de kaart verandert alleen hoe ze wordt getekend:

- **Draait** — volle kleuren, water dat met de huidige snelheid beweegt.
- **Gestopt** — dezelfde afbeelding in grijs, zonder stroming.
- **Losgekoppeld** — hetzelfde grijs, plus een knipperende voedingskabel.

### Skimmer

Drie verschillende afbeeldingen, een per toestand van de beker:

<table>
  <tr>
    <td align="center"><img src="../../src/img/redsea/RSRUN/reefrun_skimmer_on.png" width="100%"/><br/><b>Draait</b><br/>Schuim in de beker, opstijgende belletjes, bewegend water</td>
    <td align="center"><img src="../../src/img/redsea/RSRUN/reefrun_skimmer_full.png" width="100%"/><br/><b>Beker vol</b><br/>Alleen nog een strook schuim onder het deksel</td>
    <td align="center"><img src="../../src/img/redsea/RSRUN/reefrun_skimmer_off.png" width="100%"/><br/><b>Gestopt</b><br/>Lege beker, grijs, geen belletjes</td>
  </tr>
</table>

Een losgekoppelde skimmer ziet er precies uit als een gestopte: alleen de knipperende kabel
maakt het verschil. Dat knipperen betekent dat de ReefRun `missing_pump` meldt: de pomp is
geconfigureerd, maar de controller ziet haar niet meer. Controleer de stekker voordat u
verder zoekt.

De toestand "beker vol" wordt gemeld door de sensor in de opvangkamer. Het pomphuis krijgt
dan zijn eigen afbeelding en het bewegende schuim krimpt tot een dunne strook onder het
deksel, of de zelfregeling nu aan staat of niet. Het knipperende waarschuwingspictogram
naast de schakelaar voor de volle beker verschijnt alleen als `sensor_controlled` aan
staat, want met de sensor uit onderneemt de controller niets bij een volle beker.

### Een pomp toevoegen

Een aansluiting zonder geconfigureerde pomp toont een plaatshouder **add** in plaats van een
pomphuis:

<img src="../../src/img/redsea/RSRUN/add_pump.png" width="20%"/>

Een klik erop opent het configuratievenster, waar **Detect and add** de controller vraagt wat
er is aangesloten en het in één stap registreert. Het gedetecteerde model is maar een
voorstel en klopt soms niet, dus de modellenlijst blijft daarna aanpasbaar: kies voor een DC
Skimmer rsk-300, rsk-600 of rsk-900. De naam van de pomp kan in hetzelfde venster worden
gewijzigd.

De plaatshouder staat op elke niet-geconfigureerde aansluiting, dus ook op een aansluiting
die u nooit wilt gebruiken. Wie maar één pomp heeft, kan hem in de kaarteditor helemaal
verbergen.

<img src="../img/rsrun/editor.png"/>

### Schema

<img src="../img/rsrun/schedule.png"/>

De blauwe curve is de geprogrammeerde snelheid over 24 uur. De verticale rode lijn geeft het
huidige uur aan, en de stip erop de snelheid die het schema vraagt.

Volgt de pomp haar schema niet — voedermodus, volle beker gedetecteerd, beveiliging tegen
overschuimen — dan zakt de stip naar de **werkelijke** snelheid en toont een rood segment het
verschil, met de waarde erbij:

<img src="../img/rsrun/schedule_deviation.png"/>

Ook het verleden van de dag blijft zichtbaar: de werkelijke snelheid wordt in rood getekend
waar ze van het schema afweek, boven een lichtere band tot aan de as, zodat een periode van
automatische regeling — een skimmer die ongezien zijn eigen snelheid verlaagde — in één
oogopslag te zien is. De gegevens komen van de recorder, dus de snelheidsentiteit moet worden
opgenomen (dat is zo, tenzij u haar hebt uitgesloten).

Een klik op de grafiek opent de schema-editor: voeg punten toe of verwijder ze, wijzig tijden en snelheden, probeer een punt uit op het apparaat, en sla dan op.

<img src="../img/rsrun/schedule_editor.png"/>

## Berichten

<img src="../img/rsrun/zone_6.png"/>

---

Deze zone toont de laatste systeemberichten van de ReefRun, op twee regels:

- De grijze regel toont het **laatste bericht**.
- De roze regel toont het **laatste alarm**, voorafgegaan door het symbool ⚠.

Een klik op het pictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> wist het bijbehorende bericht.

Deze regels kunnen in de kaarteditor worden verborgen.

<img src="../img/rsrun/editor_2.png" />

---

[← Terug naar de hoofdpagina](README.nl.md)
