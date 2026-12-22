[← Terug naar de hoofdpagina](README.nl.md)

# ReefATO

ReefATO+ met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/2R0DHp2eqT4/0.jpg)](https://www.youtube.com/watch?v=2R0DHp2eqT4)

De ReefATO+-kaart is een visuele manier om de RSATO+-controller te bedienen, met
het RO/DI-reservoir en zijn pomp, de niveausonde die aan de bak is geklemd en de
leksonde op de vloer.

De niveausonde van de ReefATO+ wordt altijd getekend. De **pomp** en de
**leksonde** zijn optioneel. Wat het apparaat niet meldt, wordt helemaal niet
getekend, en de bediening die ervan afhangt verdwijnt mee: een ReefATO+ zonder
leksonde toont een kaart zonder leksonde, geen grijze.

<img src="../img/rsato/rsato_zones.png"/>

De kaart is verdeeld in 7 zones:

1. Controller: werkingsmodus, voeding, onderhoudsmodus, configuratie, wifi en automatisch bijvullen
2. Instellingen van de accessoires: ATO-pomp, leksonde, niveausonde
3. RO/DI-reservoir: vulknoppen, resterend volume en autonomie
4. Zoemer
5. Leksonde
6. Aquarium: waterniveau, temperatuur en dagverbruik
7. Laatste bericht en laatste alarm

## Controller

<img src="../img/rsato/zone_1.png"/>

---

De tekst op de voorkant van de controller is de **werkingsmodus** die het
apparaat meldt (Auto, Manual, Leak…), in de taal van Home Assistant.

<span>De aan/uit-schakelaar <img src="../img/mdi/mdi_power-plug.png" width="20"/> zet de ReefATO+ aan of uit.</span>

<img src="../img/rsato/off_mode.png" width="50%"/>

<span>De onderhoudsschakelaar <img src="../img/mdi/mdi_account-wrench.png" width="20"/> schakelt naar de onderhoudsmodus.</span>

<img src="../img/rsato/maintenance.png" width="50%"/>

<span>Klik op het pictogram <img src="../img/rsdose/cog_icon.png" width="30"/> voor de algemene configuratie van de ReefATO+: de instellingen of de opgevraagde gegevens verversen, het apparaat herstarten, zijn firmware bijwerken.</span>

<img src="../img/rsato/zone_1_dialog_config.png" width="50%"/>

<span>Klik op het pictogram <img src="../img/mdi/wifi_icon.png" width="30"/> voor de netwerkinstellingen.</span>

<img src="../img/rsato/zone_1_dialog_wifi.png" width="50%"/>

<span>De schakelaar <img src="../img/mdi/mdi_waves-arrow-up.png" width="20"/> op de tweede rij zet het **automatisch bijvullen** aan of uit. Staat hij uit, dan vult het apparaat nooit uit zichzelf bij en werken alleen de knoppen van zone 3 nog op de pomp. Hij is verborgen als er geen pomp gekoppeld is.</span>

## Instellingen van de accessoires

<img src="../img/rsato/zone_2.png"/>

---

De drie pictogrammen volgen de drie aansluitingen van het voorpaneel, in dezelfde
volgorde: van links naar rechts de **ATO-pomp**, de **leksonde** en de
**niveausonde**. Elk opent een venster voor dat accessoire. De pictogrammen van de
pomp en de leksonde verdwijnen samen met het accessoire als hun aansluiting niet
gebruikt wordt.

<span>Het pomppictogram <img src="../img/mdi/mdi_pump.png" width="30"/> toont of de pomp draait, het gemeten verbruik en debiet, de drie stroomdrempels waarmee de firmware vergelijkt om droogloop of een blokkade vast te stellen, en wat de laatste vulbeurt startte.</span>

<img src="../img/rsato/zone_2_dialog_pump.png" width="50%"/>

<span>Het leksondepictogram <img src="../img/mdi/mdi_pipe-leak.png" width="30"/> toont of de sonde is aangesloten, of ze is ingeschakeld, het oordeel nat/droog en de ruwe meting erachter, plus de zoemer die deze sonde aanstuurt.</span>

<img src="../img/rsato/zone_2_dialog_leak.png" width="50%"/>

<span>Het niveausondepictogram <img src="../img/mdi/mdi_hydraulic-oil-level.png" width="30"/> toont eerst de toestand van de sonde — aangesloten, gekalibreerd, te controleren, in fout — want een niet-gekalibreerde of vervuilde sonde maakt elke meting eronder zinloos. Daarna het niveau zelf, de twee elektroden erachter, de temperatuursensor in dezelfde behuizing, en de identiteit en de gebruiksdata van de patroon.</span>

<img src="../img/rsato/zone_2_dialog_ato_sensor.png" width="50%"/>

## RO/DI-reservoir

<img src="../img/rsato/zone_3.png"/>

---

Deze zone is het reservoir waaruit de ATO zijn water haalt, met de drie knoppen waarmee u de
pomp met de hand bedient:

<table>
  <tr>
    <td align="center"><img src="../img/mdi/mdi_water-pump.png" width="40"/><br/><b>Vullen</b><br/>Start een handmatige vulbeurt</td>
    <td align="center"><img src="../img/mdi/mdi_water-pump-off.png" width="40"/><br/><b>Stoppen</b><br/>Stopt de lopende vulbeurt</td>
    <td align="center"><img src="../img/mdi/mdi_play-circle-outline.png" width="40"/><br/><b>Hervatten</b><br/>Schakelt de pomp weer in</td>
  </tr>
</table>

Dit deel toont het niveau van de watervoorraad, berekend uit de opgegeven inhoud
van het reservoir en de werkelijke waarde. Een leeg reservoir toont nog steeds een
waterlijn: het water dat de pomp niet kan opzuigen. Onder 10% knippert het water,
om te melden dat het reservoir bijna leeg is.

Een klik op het water opent het venster van het reservoir, waar de inhoud kan
worden aangepast:

<img src="../img/rsato/zone_3_dialog_ato_tank.png" width="50%"/>

Het getal linksonder in het reservoir is de **autonomie**: het aantal dagen
voordat het leeg is, door de integratie berekend uit het gemiddelde dagverbruik.
Een klik erop opent het more-info-venster.

Tijdens een vulbeurt stroomt er water uit de uitloop boven de sump.

<img src="../img/rsato/zone_3_filling.png"/>

## Zoemer

<img src="../img/mdi/mdi_bell-ring_red.png" width="40"/>

---

<span>De bel <img src="../img/mdi/mdi_bell-ring_red.png" width="20"/> <img src="../img/mdi/mdi_bell-off_red.png" width="20"/> volgt de zoemerinstelling van het apparaat en wordt grijs als die uit staat.</span>

Een klik opent het venster van de zoemer: de instelling zelf, of hij op dit moment
klinkt, en de toestand van de leksonde ter verduidelijking.

<img src="../img/rsato/zone_4_dialog_buzzer.png" width="50%"/>

**Lang indrukken** schakelt de zoemer rechtstreeks om. De twee gebaren zijn bewust
gescheiden: het alarm stilzetten is een veiligheidsinstelling, niet iets wat u per
ongeluk doet terwijl u de details opent.

> [!NOTE]
> De zoemer is niet alleen het lekalarm: het apparaat laat hem ook klinken bij
> pompstoringen, dus hij blijft beschikbaar op een ReefATO+ zonder leksonde. Het
> pictogram is alleen verborgen bij versies van de integratie die de instelling nog
> niet aanbieden.

## Leksonde

<img src="../img/rsato/zone_5.png"/>

---

De sonde wordt alleen getekend als ze echt is aangesloten. Is ze aangesloten maar
in de app uitgeschakeld, dan is ze grijs: ze is er, maar detecteert niets.

Wordt er water gedetecteerd, dan knippert de sonde en breidt zich onderaan de
afbeelding een plas uit.

<table>
  <tr>
    <th align="center">Lek in het aquarium</th>
    <th align="center">Lek in het RO/DI-reservoir</th>
    <th align="center">Lek uit onbekende bron</th>
  </tr>
  <tr>
    <td align="center"><img src="../img/rsato/zone_5_leak_aquarium.png"/></td>
    <td align="center"><img src="../img/rsato/zone_5_leak_rodi.png"/></td>
    <td align="center"><img src="../img/rsato/zone_5_leak_unknown.png"/></td>
  </tr>
</table>

## Aquarium

<img src="../img/rsato/zone_6.png"/>

---

Het waterniveau in dit deel toont de detectietoestand van de ATO-sonde.

| Toestand        | Betekenis                                                     |
| --------------- | ------------------------------------------------------------- |
| Below           | Het oppervlak staat onder de sonde: de ATO houdt het niet bij |
| Desired level 1 | Eerste bijvulmarkering                                        |
| Desired level 2 | Tweede bijvulmarkering                                        |
| Above           | Het oppervlak staat boven de sonde: de bak is te vol          |

Beide uitersten zijn abnormaal, dus bij **Below** en **Above** knippert het water.
Een sonde in fout, of een entiteit die nog niets heeft gemeld, heeft helemaal geen
hoogte: de kaart tekent dan het teken "geen meting" in plaats van een lege bak.

<table>
  <tr>
    <th align="center">Below</th>
    <th align="center">Desired level 1</th>
    <th align="center">Desired level 2</th>
    <th align="center">Above</th>
    <th align="center">Geen meting</th>
  </tr>
  <tr>
    <td align="center"><img src="../img/rsato/zone_6_water_level_below.png"/></td>
    <td align="center"><img src="../img/rsato/zone_6_water_level_1.png"/></td>
    <td align="center"><img src="../img/rsato/zone_6_water_level_2.png"/></td>
    <td align="center"><img src="../img/rsato/zone_6_water_level_above.png"/></td>
    <td align="center"><img src="../img/rsato/zone_6_water_level_error.png"/></td>
  </tr>
</table>

De temperatuur onderaan de bak komt van de sensor in de niveausonde en wordt
alleen gemeld als die op het apparaat is ingeschakeld.

De grafiek in de hoek is het **verbruik van de dag**: het sinds middernacht
bijgevulde volume, in oranje gevuld, tegenover het lopende daggemiddelde in rood.
Het venster is de kalenderdag en geen voortschrijdende 24 uur, omdat de teller om
middernacht op nul gaat.

Een klik op de grafiek opent het verbruiksvenster, hetzelfde verhaal met de cijfers
erbij: vulbeurten en volume, telkens voor vandaag, als daggemiddelde en als totaal
sinds het begin, plus wat er nog in het reservoir zit.

<img src="../img/rsato/zone_6_dialog_usage.png" width="50%"/>

## Storingen

De kaart heeft geen apart waarschuwingslampje: wat in storing is, knippert, onder
een lichtrode tint.

| Knipperend element | Wat het apparaat meldt                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| De pomp            | Defect, geblokkeerde pomp, vulbeurt te lang, leeg reservoir of ontbrekende niveausonde                   |
| De leksonde        | Water gedetecteerd, aan de RO/DI-kant of aan de aquariumkant                                             |
| Het waterniveau    | Het oppervlak staat onder of boven de sonde                                                              |
| De hele afbeelding | De niveausonde moet gecontroleerd worden of kan niet meten: geen enkel getoond niveau is nog betrouwbaar |

Een pomp die als ontbrekend wordt gemeld is geen storing: de pomp, de vulknoppen,
het reservoir en de verbruiksgrafiek worden dan gewoon niet getekend.

## Berichten

<img src="../img/rsato/zone_7.png"/>

---

Deze zone toont de laatste systeemberichten van de ReefATO+, op twee regels:

- De grijze regel toont het **laatste bericht**.
- De roze regel toont het **laatste alarm**, voorafgegaan door het symbool ⚠.

Een klik op het pictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> wist het bijbehorende bericht.

Deze regels kunnen in de kaarteditor worden verborgen.

## Kaarteditor

<img src="../img/rsato/editor.png" width="50%"/>

---

Naast de twee berichtregels heeft de ReefATO+ drie opties. Ze zijn er voor een
bijvulkring waarvoor het apparaat niet bedoeld is: een osmosetoestel dat
rechtstreeks op de sump is aangesloten, met een klep die door Home Assistant wordt
gestuurd in plaats van de Red Sea-pomp.

### Oneindig RO/DI-reservoir

Standaard uit. Een osmosetoestel dat rechtstreeks bijvult heeft geen reservoir, dus
er kan niets leegraken, en alles wat de kaart over een reservoir zegt gaat over een
bak die niet bestaat.

Staat de optie aan, dan vervallen het percentage op het reservoir en het venster
erachter, wordt de autonomie ∞, en zijn het pictogram met de pompinstellingen en de
hervatknop verborgen: bij continue toevoer is er geen vulcyclus om aan het apparaat
terug te geven. Het water, de vulknoppen en de verbruiksgrafiek blijven.

### Entiteit van het toegevoerde volume

Een schakelaar en een entiteitskiezer. Staat hij aan, dan komt de oranje curve van de
daggrafiek uit een eigen entiteit — een debietmeter op de osmoseleiding — in plaats
van uit de teller van het apparaat. Het rode lopende gemiddelde blijft dat van het
apparaat: alleen de bron van het volume verandert, niet de vergelijking.

De schakelaar bepaalt of de entiteit gebruikt wordt: een entiteit die van een eerdere
configuratie is overgebleven wordt genegeerd en neemt niet stilletjes weer over.

### Entiteiten voor vullen en stoppen

Elk van beide knoppen kan aan een entiteit van een andere integratie worden
gekoppeld, om uw eigen klep te bedienen. De dienst volgt uit het domein van de
entiteit, want met de keuze van de entiteit ligt die al vast:

| Domein van de entiteit    | Vullen       | Stoppen       |
| ------------------------- | ------------ | ------------- |
| `button`, `input_button`  | `press`      | `press`       |
| `switch`, `input_boolean` | `turn_on`    | `turn_off`    |
| `valve`                   | `open_valve` | `close_valve` |
| `script`                  | `turn_on`    | `turn_on`     |

Eén schakelaar volstaat: aan vult, uit stopt. Laat de andere kiezer leeg, en de tweede
knop gebruikt dezelfde entiteit met de omgekeerde dienst; hetzelfde geldt voor een
`input_boolean` of een `valve`. Twee drukknoppen moeten apart worden gekozen, want een
druk op een knop heeft geen richting.

Een gekoppelde knop volgt de Red Sea-pomp ook niet meer: hij blijft zichtbaar op een
ReefATO+ die helemaal geen pomp meldt, en dat is precies de bedoeling.

De opties worden bewaard onder het model zoals Home Assistant het meldt:

```yaml
type: custom:reef-card
device: "123456789012" # stable id of the device (its name works too)
conf:
  RSATO+:
    devices:
      "123456789012":
        name: MY-RSATO # label only
        infinite_tank: true
        external_usage: true
        external_usage_entity: sensor.rodi_flow_meter
        fill_entity: switch.rodi_valve
        stop_fill_entity: "" # left empty: the switch above stops it too
```

---

[← Terug naar de hoofdpagina](README.nl.md)
