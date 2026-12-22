[← Terug naar de hoofdpagina](README.nl.md)

# ReefControl-Power

ReefControl en ReefControl-Power met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/voFobfc7Slk/0.jpg)](https://www.youtube.com/watch?v=voFobfc7Slk)

De ReefControl-Power-kaart tekent het stroomcentrum met zijn stopcontacten, wat er op
elk is aangesloten, en links ofwel zijn eigen temperatuursonde, ofwel de
[ReefControl](reefcontrol.nl.md#reefcontrol) waaraan het gekoppeld is.

Beide modellen worden ondersteund: ze verschillen alleen in het aantal stopcontacten.

<table>
  <tr>
    <th align="center">RSPOWER6</th>
    <th align="center">RSPOWER8</th>
  </tr>
  <tr>
    <td align="center"><img src="../img/rspower/rspower6.png"/></td>
    <td align="center"><img src="../img/rspower/rspower8.png"/></td>
  </tr>
</table>

De rest van deze pagina toont de RSPOWER6: alles werkt hetzelfde op de RSPOWER8.

<img src="../img/rspower/rspower_zones.png"/>

De kaart is verdeeld in 6 zones:

1. Voeding en onderhoudsmodus
2. Configuratie, wifi en batterij
3. Stopcontacten
4. Temperatuursonde of verbinding met de ReefControl
5. Gekoppelde apparaten
6. Laatste bericht en laatste alarm

## Voeding en onderhoudsmodus

<img src="../img/rspower/zone_1.png"/>

---

<span>De aan/uit-schakelaar <img src="../img/mdi/mdi_power-plug.png" width="20"/> zet de ReefControl-Power aan of uit.</span>

<img src="../img/rspower/off_mode.png" width="50%"/>

Staat hij uit, dan houdt de kaart alleen de aan/uit-schakelaar, de afbeelding van de
temperatuursonde of van de gekoppelde ReefControl, en de koppelingen naar andere
apparaten over: de naam van de hub en de op de stopcontacten aangesloten apparaten
openen nog steeds hun eigen kaart. De stopcontacten verliezen hun knoppen, namen en
verbruik, en de sonde haar meting en instellingen.

<span>De onderhoudsschakelaar <img src="../img/mdi/mdi_account-wrench.png" width="20"/> schakelt naar de onderhoudsmodus.</span>

<img src="../img/rspower/maintenance.png" width="50%"/>

## Configuratie / wifi

<img src="../img/rspower/zone_2.png"/>

---

<span>Klik op het pictogram <img src="../img/rsdose/cog_icon.png" width="30"/> voor de algemene configuratie van de ReefControl-Power: de instellingen of de opgevraagde gegevens verversen, het apparaat herstarten, zijn firmware bijwerken, en zijn regio en aantal stopcontacten bekijken.</span>

In hetzelfde venster voegt u de lokale temperatuursonde toe of verwijdert u ze, en
ontkoppelt u de ReefControl. De sonde en de hub sluiten elkaar uit, dus een knop die niet
van toepassing is, is grijs in plaats van verborgen: u ziet welke acties er bestaan.

<img src="../img/rspower/zone_2_dialog_config.png" width="50%"/>

<span>Klik op het pictogram <img src="../img/mdi/wifi_icon.png" width="30"/> voor de netwerkinstellingen.</span>

<img src="../img/rspower/zone_2_dialog_wifi.png" width="50%"/>

<span>Het pictogram <img src="../img/mdi/battery.png" width="30"/> toont het batterijniveau van de ReefControl-Power.</span>

## Stopcontacten

<img src="../img/rspower/zone_3.png"/>

---

De tekst op de voorkant van het stroomcentrum is zijn **werkingsmodus** (Auto, Setup…),
naast het **totale verbruik** van zijn stopcontacten. Een klik op het verbruik opent het
more-info-venster.

Elk stopcontact toont, van boven naar beneden:

- Zijn **naam**.
- Zijn **knop**, omlijnd in de kleur van het stopcontact, met een rood pictogram als het
  onder spanning staat en een grijs als het uit is. Ze toont een stekker, of het
  pictogram van het aangesloten apparaat (zie [Gekoppelde apparaten](#gekoppelde-apparaten)).
- Zijn **verbruik**, dat het more-info-venster opent.

Kleine pictogrammen onderaan de knop tonen hoe het stopcontact wordt gestuurd:

| Pictogram                                                                                                                                                                                                                                                                                                                           | Betekenis                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| <img src="../img/mdi/mdi_power.png" width="20"/>                                                                                                                                                                                                                                                                                    | Met de hand aan of uit                                                       |
| <img src="../img/mdi/mdi_clock-time-nine-outline.png" width="20"/>                                                                                                                                                                                                                                                                  | Volgt een schema — een klik opent de editor                                  |
| <img src="../img/mdi/mdi_thermometer.png" width="20"/> <img src="../img/mdi/mdi_ph.png" width="20"/> <img src="../img/mdi/mdi_water-percent.png" width="20"/> <img src="../img/mdi/mdi_flash-triangle.png" width="20"/> <img src="../img/mdi/mdi_water-alert.png" width="20"/> <img src="../img/mdi/mdi_cup-water.png" width="20"/> | Volgt een sonde: temperatuur, pH, saliniteit, ORP, lek of ATO-waterniveau    |
| <img src="../img/mdi/mdi_hand-back-left-outline.png" width="20"/>                                                                                                                                                                                                                                                                   | Zijn schema of sonde is onderbroken: het stopcontact is met de hand uitgezet |

Een stopcontact dat nooit is geconfigureerd toont een **+** in plaats van zijn knop: een
klik opent de instellingen om er een modus aan te geven.

Een **klik** op de knop opent de instellingen van het stopcontact. **Lang indrukken**
zet het stopcontact rechtstreeks aan of uit.

### Stopcontact

<img src="../img/rspower/zone_3_dialog_socket.png" width="50%"/>

Het venster begint met de naam, de schakelaar, de toestand en het verbruik van het
stopcontact, en biedt daarna de vier modi:

- **On** / **Off**: het stopcontact blijft onder spanning, of niet.
- **Schedule**: een tijdlijn van 24 uur en de lijst van de intervallen waarin het
  stopcontact **aan** staat. Voeg intervallen toe, wijzig of verwijder ze; een interval
  dat eindigt voordat het begint, of dat het vorige overlapt, wordt onder de lijst
  toegelicht en blokkeert het opslaan.

<img src="../img/rspower/zone_3_socket_schedule.png" width="50%"/>

- **Sensor**: het stopcontact volgt een sonde — de lokale temperatuursonde van het
  stroomcentrum, of een sonde van de gekoppelde ReefControl, ingebouwde temperaturen
  inbegrepen. Kies of het stopcontact **aan** of **uit** gaat, als de meting **boven** of
  **onder** een **drempel** komt, met een **hysterese** (een dode zone rond de drempel,
  zodat het stopcontact niet blijft schakelen), en wat er moet gebeuren als de sonde
  wegvalt. Een stopcontact dat een ATO-sonde volgt heeft geen drempel nodig.

<img src="../img/rspower/zone_3_socket_sensor.png" width="50%"/>

Er wordt niets naar het apparaat gestuurd voordat u op **Save** drukt.

Is een stopcontact dat een schema of een sonde volgt met de hand uitgezet, dan opent het
venster op die automatische modus, meldt het dat die onderbroken is, en kunt u die
**hervatten** zonder het schema of de regel opnieuw in te voeren.

<img src="../img/rspower/zone_3_socket_override.png" width="50%"/>

<span>Het prullenbakpictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> rechtsboven wist de configuratie van het stopcontact, na bevestiging: het krijgt zijn fabrieksnaam terug en heeft geen modus meer.</span>

<img src="../img/rspower/zone_3_dialog_delete.png" width="50%"/>

## Temperatuursonde of verbinding met de ReefControl

Links op de kaart staat waar het stroomcentrum zijn temperatuur vandaan haalt: zijn eigen
sonde, of de ReefControl waaraan het gekoppeld is. De twee sluiten elkaar uit.

### Temperatuursonde

<img src="../img/rspower/zone_4_temperature.png"/>

---

De lokale temperatuursonde wordt getekend terwijl ze op het stroomcentrum is aangesloten,
met haar meting in de kleur van haar niveau en een situatiebalk langs de sonde (een stip
in de compacte modus van de kaarteditor). Een klik op de balk opent de laatste 24 uur van
de temperatuur over haar zones.

Een losgekoppelde sonde knippert onder een lichtrode tint.

<span>Een klik op het tandwiel <img src="../img/rsdose/cog_icon.png" width="30"/> opent de instellingen van de sonde: haar naam, een knop om ze nu uit te lezen, haar gewenste en aanvaardbare bereiken, haar kalibratie ten opzichte van de werkelijke temperatuur, en haar schakelaars voor logboek en meldingen.</span>

<img src="../img/rspower/zone_4_dialog_temperature.png" width="50%"/>

### Verbinding met de ReefControl

<img src="../img/rspower/zone_4_rscontrol.png"/>

---

Een gekoppelde ReefControl neemt de plaats van de sonde in: zijn kabel wordt getekend met
de naam van de hub erlangs. Een klik op de naam opent de kaart van de hub.

<span>Het pictogram <img src="../img/mdi/mdi_web.png" width="20"/> opent het venster van de verbinding: de gekoppelde hub, zijn type en toestand, en of hij met het stroomcentrum en met het internet verbonden is.</span>

<img src="../img/rspower/zone_4_dialog_rscontrol.png" width="50%"/>

Is de hub gekoppeld maar niet bereikbaar, dan knippert de verbinding onder een lichtrode
tint.

## Gekoppelde apparaten

<img src="../img/rspower/zone_5.png"/>

---

Het stroomcentrum weet niet wat er op zijn stopcontacten is aangesloten: dat geeft u aan in
de kaarteditor. Een stopcontact dat aan een Red Sea-apparaat of een Aqua Medic-pomp is
gekoppeld, toont:

- een afbeelding van het apparaat onder het stopcontact, in twee verspringende rijen zodat
  buren elkaar niet overlappen, ermee verbonden door een leiding in de kleur van het
  stopcontact (grijs als het uit is);
- het pictogram van het apparaat op de knop van het stopcontact, in plaats van de stekker.

Een ReefRun-pomp wordt afgebeeld volgens haar functie, opvoerpomp of eiwitafschuimer, en
niet volgens haar controller. Elk ander apparaat dat Home Assistant kent kan ook worden
gekoppeld, maar heeft nog geen afbeelding.

Voor een toestel dat Home Assistant niet kent (een verwarmer, een lamp, een ventilator…) kiest u **Other**: de knop toont dan <img src="../img/mdi/mdi_dots-horizontal-circle-outline.png" width="20"/> in plaats van de stekker, zonder afbeelding eronder.

De afbeelding volgt de toestand van het apparaat:

| Weergave   | Toestand van het Red Sea-apparaat                                                      |
| ---------- | -------------------------------------------------------------------------------------- |
| Normaal    | Werkt normaal                                                                          |
| Grijs      | Uitgeschakeld                                                                          |
| Knipperend | Al het andere: handmatige modus, onderhoud, niet beschikbaar, een pomp die niet werkt… |

Apparaten van andere integraties worden altijd normaal getekend.

Een klik op de afbeelding opent de kaart van het apparaat.

## Berichten

<img src="../img/rspower/zone_6.png"/>

---

Deze zone toont de laatste systeemberichten van de ReefControl-Power, op twee regels:

- De grijze regel toont het **laatste bericht**.
- De roze regel toont het **laatste alarm**, voorafgegaan door het symbool ⚠.

Een klik op het pictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> wist het bijbehorende bericht.

Deze regels kunnen in de kaarteditor worden verborgen.

## Kaarteditor

<img src="../img/rspower/editor.png" width="50%"/>

---

Naast de twee berichtregels heeft de ReefControl-Power deze opties:

- **Compact probes**: de temperatuur wordt getoond als een stip in de kleur van haar
  niveau in plaats van een situatiebalk.
- **Sockets colors**: de kleur van elk stopcontact, gebruikt voor zijn knop en voor de
  leiding naar het gekoppelde apparaat.
- **Linked device**: per stopcontact het aangesloten apparaat, of **None**. **Other** staat voor een toestel dat Home Assistant niet kent.
- **Linked equipment**: per stopcontact een toestel uit de [reeftech-catalog](https://github.com/Elwinmage/reeftech-catalog) waarmee Home Assistant niet kan praten (verwarmer, ventilator, pomp…), gekozen op categorie, merk en model. Op het stopcontact verschijnt zijn afbeelding, of anders de afbeelding of het pictogram van zijn categorie. Vereist de integratie _Reef maintenance_, die de catalogus levert; een stopcontact heeft ofwel een gekoppeld apparaat, ofwel een gekoppeld toestel. Daaronder laat **Keep its maintenance** de integratie _Reef maintenance_ het toestel aanmaken met de taken uit de catalogus (die dan in de onderhoudsweergave verschijnen); **Stop keeping it** verwijdert het. Beide vereisen een beheerder.

De opties worden bewaard onder het model zoals Home Assistant het meldt:

```yaml
type: custom:reef-card
device: "210987654321" # stable id of the device (its name works too)
conf:
  RSPOWER6:
    devices:
      "210987654321":
        name: MY-RSPOWER # label only
        compact_probes: false
        sockets:
          socket_1:
            color: "255,0,0"
            linked_device: 0123456789abcdef0123456789abcdef
          socket_3:
            linked_device: fedcba9876543210fedcba9876543210
          socket_4:
            linked_equipment: eheim-thermocontrol-200 # or category:heater
```

---

[← Terug naar de hoofdpagina](README.nl.md)
