[← Terug naar de hoofdpagina](README.nl.md)

# ReefControl

ReefControl en ReefControl-Power met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/voFobfc7Slk/0.jpg)](https://www.youtube.com/watch?v=voFobfc7Slk)

De ReefControl-kaart tekent de hub zoals hij is aangesloten: de ReefSense-sondes die
aan hun uitbreidingsboxen hangen, de 12V-poorten, de ATO-pomp als een poort er een
aanstuurt, en de gekoppelde [ReefControl-Power](reefcontrol-power.nl.md#reefcontrol-power) erboven.

Beide modellen worden ondersteund. De Pro neemt tot 7 sondes (een tweede
uitbreidingsbox wordt getekend zodra een vijfde sonde is aangesloten) en heeft twee
12V-poorten; de Lite neemt 2 sondes en heeft één 12V-poort.

<table>
  <tr>
    <th align="center">RSCONTROLPRO</th>
    <th align="center">RSCONTROLLITE</th>
  </tr>
  <tr>
    <td align="center"><img src="../img/rscontrol/rscontrolpro.png"/></td>
    <td align="center"><img src="../img/rscontrol/rscontrollite.png"/></td>
  </tr>
</table>

De rest van deze pagina toont de Pro: alles werkt hetzelfde op de Lite.

<img src="../img/rscontrol/rscontrol_zones.png"/>

De kaart is verdeeld in 7 zones:

1. Controller: voeding, onderhoudsmodus, configuratie, wifi en zoemer
2. Gekoppeld stroomcentrum (ReefControl-Power)
3. Samenvatting van de metingen
4. Sondes
5. 12V-poorten
6. ATO
7. Laatste bericht en laatste alarm

## Controller

<img src="../img/rscontrol/zone_1.png"/>

---

De tekst op de voorkant van de hub is de **werkingsmodus** die het apparaat meldt
(Auto, Setup, Maintenance…), in de taal van Home Assistant.

<span>De aan/uit-schakelaar <img src="../img/mdi/mdi_power-plug.png" width="20"/> zet de ReefControl aan of uit.</span>

<img src="../img/rscontrol/off_mode.png" width="50%"/>

Staat hij uit, dan meet en stuurt de hub niets, dus de kaart houdt alleen de
aan/uit-schakelaar en de afbeeldingen van de hardware over: de sondes verliezen hun
waarden, balken en instellingen, en de zoemer, de samenvatting, de 12V-poorten en de
configuratiepictogrammen zijn verborgen.

<span>De onderhoudsschakelaar <img src="../img/mdi/mdi_account-wrench.png" width="20"/> schakelt naar de onderhoudsmodus.</span>

<img src="../img/rscontrol/maintenance.png" width="50%"/>

<span>Klik op het pictogram <img src="../img/rsdose/cog_icon.png" width="30"/> voor de algemene configuratie van de ReefControl: de instellingen of de opgevraagde gegevens verversen, het apparaat herstarten, zijn firmware bijwerken, de instellingen van de [temperatuurfusie](https://github.com/Elwinmage/ha-reefbeat-component/blob/main/doc/en/reefcontrol.md#multi-probe-temperature-fusion), de toestand van het netwerk en de kabel, en de koppeling met een ReefControl-Power.</span>

<img src="../img/rscontrol/zone_1_dialog_config.png" width="50%"/>

<span>Klik op het pictogram <img src="../img/mdi/wifi_icon.png" width="30"/> voor de netwerkinstellingen.</span>

<img src="../img/rscontrol/zone_1_dialog_wifi.png" width="50%"/>

### Zoemer

<span>De bel <img src="../img/mdi/mdi_bell-alert.png" width="20"/> staat op de statusled van de hub. Ze is groen zolang de zoemer stil is, rood en knipperend terwijl hij klinkt, en blijft rood nadat het alarm is weggeklikt.</span>

Een klik opent het venster van de zoemer: wat hij nu doet en waarom, daarna de twee
alarmgeluiden — het **gevaar**-alarm (een meting buiten haar bereik) en het
**lek**-alarm — elk met schakelaar, frequentie en duty cycle, de vertraging van het
gevaaralarm en de lekdetector.

<img src="../img/rscontrol/zone_1_dialog_buzzer.png" width="50%"/>

## Gekoppeld stroomcentrum

<img src="../img/rscontrol/zone_2.png"/>

---

Is er een ReefControl-Power aan de hub gekoppeld, dan wordt die erboven getekend, met 6
of 8 stopcontacten volgens het model, met de kabel naar de hub. Een stopcontact onder
spanning licht op met een lichtrood masker.

Een klik op het stroomcentrum opent zijn eigen kaart (zie
[ReefControl-Power](reefcontrol-power.nl.md#reefcontrol-power)).

Is het stroomcentrum gekoppeld maar niet bereikbaar, dan knippert het onder een
lichtrode tint. Koppelen en ontkoppelen gebeurt in het configuratievenster van de
controller.

## Samenvatting

<img src="../img/rscontrol/zone_3.png"/>

---

De balk tussen het stroomcentrum en de sondes vat elke meting van de hub samen, van
links naar rechts:

- Een waarschuwing <img src="../img/mdi/mdi_alert.png" width="20"/>, alleen als er iets mis is: oranje als de slechtste meting aanvaardbaar is, rood als er een in gevaar is. Ingebouwde temperaturen tellen ook mee.
- De **temperatuur**: de gefuseerde waarde als de hub meerdere temperatuurbronnen heeft, anders die van de temperatuursonde, anders de eerste ingebouwde temperatuur. De gefuseerde waarde krijgt haar kleur van de strengste grenzen van de sondes die een temperatuur geven; overlappen die niet, van die van de temperatuursonde.
- <span>Een thermometer <img src="../img/mdi/mdi_thermometer-alert.png" width="20"/>, alleen als de hub een van zijn temperatuurbronnen wantrouwt; de tooltip noemt de sonde in kwestie.</span>
- pH, ORP en saliniteit, één vermelding per sonde.
- <span>Een druppel <img src="../img/mdi/mdi_water-alert.png" width="20"/> per leksonde, rood als ze nat is.</span>
- <span>Golven <img src="../img/mdi/mdi_waves.png" width="20"/> per ATO-sonde, groen op een gewenst niveau, oranje eronder of erboven.</span>

Elke meting krijgt de kleur van haar niveau: groen voor gewenst, oranje voor
aanvaardbaar, rood voor gevaar, wit als de sonde geen geldige meting geeft. Na de
temperatuur, de pH, de ORP en de saliniteit staat hun **trend** over het laatste uur:
een pijl omhoog, een pijl omlaag of een tilde. Een klik op een meting opent haar
geschiedenis over de niveauzones, over 24 uur of 7 dagen, met een knop naar het
more-info-venster.

## Sondes

<img src="../img/rscontrol/zone_4.png"/>

---

Elke sonde van de hub hangt aan een uitbreidingsbox, in de volgorde waarin de hub ze
opsomt. Elke sonde toont:

- Haar **meting**, met de **ingebouwde temperatuur** er vlak onder voor de pH-,
  saliniteits- en ATO-sondes, gekleurd volgens hun niveau. Een klik op een waarde
  opent haar geschiedenis, zoals in de samenvatting.
- Een **situatiebalk** per meting: de rode, oranje en groene zones zijn de op de sonde
  ingestelde bereiken gevaar, aanvaardbaar en gewenst, en de zwarte markering toont
  waar de meting staat. De hoofdmeting staat op de linkerbalk, de temperatuur op de
  rechterbalk. Een klik op een balk opent de laatste 24 uur van de meting over haar
  zones.

<img src="../img/rscontrol/zone_4_history.png" width="50%"/>

- <span>Een tandwiel <img src="../img/rsdose/cog_icon.png" width="30"/> dat de instellingen van de sonde opent.</span>

Een losgekoppelde sonde knippert onder een lichtrode tint en geeft geen meting.

Een uitgeschakelde sonde (de schakelaar **enabled** in haar instellingen) is grijs,
afbeelding en metingen: de hub leest haar niet meer uit. In de samenvatting zijn haar
metingen grijs en doorgestreept, en ze veroorzaken nooit een waarschuwing.

Een <span>knop met een sprayfles op de ReefSense-box schakelt **alle sondes tegelijk
uit** om ze schoon te maken; hij wordt dan oranje en knippert, zodat de sondes niet
uit blijven staan. Een klik schakelt ze allemaal weer in.</span>

### Instellingen van een sonde

<img src="../img/rscontrol/zone_4_dialog_probe.png" width="50%"/>

Het venster verzamelt alles over één sonde: haar metingen, haar toestand, haar gewenste
en aanvaardbare bereiken (en die van haar ingebouwde temperatuur), de weergave-eenheid
van een saliniteitssonde, en haar schakelaars: ingeschakeld, zoemer, meldingen en
onderhoud, dat de sonde buiten de temperatuurfusie houdt terwijl ze wordt schoongemaakt
of gekalibreerd.

Bij een saliniteitssonde zijn de getoonde grenzen die van de gekozen weergave-eenheid: wijzig de eenheid en het venster schakelt meteen naar de bijbehorende grenzen.

De knop **Read now** vraagt de hub om een nieuwe meting in plaats van op de volgende
opvraging te wachten; de waarden in het venster worden ter plaatse ververst.

De kalibratieknoppen onderaan tonen alleen de kalibraties van het type sonde, en geen
enkele zolang ze is losgekoppeld. Elke kalibratie opent een eigen venster, hieronder per
type sonde beschreven.

### Types sondes

#### pH

<img src="../../src/img/redsea/RSSENSE/rssense-ph-temperature.png" width="10%"/> <img src="../../src/img/redsea/RSSENSE/rssense-ph.png" width="10%"/>

De pH-meting, en de temperatuur als de sonde die heeft; een pH-sonde zonder temperatuur
heeft een eigen afbeelding, met één balk.

De kalibratie gebeurt op twee punten, zoals in de ReefBeat-app: eerst pH 7, daarna pH 10
voor zout water of pH 4 voor zoet water, telkens met de temperatuur waarvoor de
oplossing is opgegeven. Na elk punt wacht de hub tot de meting stabiel is: het venster
toont de stabiliteit en de resterende tijd, en de volgende stap komt pas vrij als de hub
klaar is. Het venster sluiten annuleert de kalibratie.

<img src="../img/rscontrol/zone_4_calibration_ph.png" width="50%"/>

#### Saliniteit

<img src="../../src/img/redsea/RSSENSE/rssense-salinity-temperature.png" width="10%"/>

De saliniteit, in de eenheid die in de instellingen van de sonde is gekozen, en de
temperatuur.

De kalibratie gebeurt op één punt: dompel de sonde in de oplossing en voer de waarde
ervan in mS/cm in (tussen 20 en 99).

<img src="../img/rscontrol/zone_4_calibration_ec.png" width="50%"/>

#### ORP

<img src="../../src/img/redsea/RSSENSE/rssense-orp.png" width="10%"/>

De ORP in mV. Om ze te kalibreren dompelt u de sonde in de referentieoplossing en voert
u de waarde van de oplossing in: de sonde geeft dan die waarde aan.

<img src="../img/rscontrol/zone_4_calibration_orp.png" width="50%"/>

#### Temperatuur

<img src="../../src/img/redsea/RSSENSE/temperature.png" width="10%"/>

De temperatuur, op één balk. Om ze te kalibreren legt u de sonde in water waarvan u de
temperatuur met een referentiethermometer hebt gemeten, wacht u tot de meting stabiel
is en voert u de werkelijke temperatuur in.

De ingebouwde temperatuur van de pH-, saliniteits- en ATO-sondes wordt op dezelfde
manier gekalibreerd, met hun eigen knop **Calibrate temperature**.

<img src="../img/rscontrol/zone_4_calibration_temperature.png" width="50%"/>

#### ATO

<img src="../../src/img/redsea/RSSENSE/rssense-ato.png" width="10%"/>

De niveausonde wordt in het water van de sump getekend, op de markering die de sonde
meldt, zoals op de [ReefATO+](reefato.nl.md#aquarium). Haar temperatuur staat op de zwarte behuizing, vlak
onder de stekker.

| Toestand        | Betekenis                                                     |
| --------------- | ------------------------------------------------------------- |
| Below           | Het oppervlak staat onder de sonde: de ATO houdt het niet bij |
| Desired level 1 | Eerste bijvulmarkering                                        |
| Desired level 2 | Tweede bijvulmarkering                                        |
| Above           | Het oppervlak staat boven de sonde: de bak is te vol          |

Bij **Below** en **Above** knippert het water. Een sonde in fout heeft helemaal geen
waterlijn.

#### Lek

<img src="../../src/img/redsea/RSSENSE/rssense-leak.png" width="10%"/>

Wordt er water gedetecteerd, dan breidt zich aan de voet van de sonde een plas uit, en
een knipperend pictogram toont waar het water vandaan komt, zoals de sonde het meldt:

<table>
  <tr>
    <th align="center">Lek van aquariumwater <img src="../img/mdi/mdi_fish.png" width="20"/></th>
    <th align="center">Lek van RO/DI-water <img src="../img/mdi/mdi_cup-water.png" width="20"/></th>
  </tr>
  <tr>
    <td align="center"><img src="../img/rscontrol/zone_4_leak_aquarium.png"/></td>
    <td align="center"><img src="../img/rscontrol/zone_4_leak_rodi.png"/></td>
  </tr>
</table>

Een leksonde waarvan de detectie uit staat is grijs: ze is er, maar detecteert niets.

> [!NOTE]
> Sondes worden toegevoegd, vervangen en verwijderd via het optiemenu van de integratie
> (zie [ha-reefbeat-component](https://github.com/Elwinmage/ha-reefbeat-component/blob/main/doc/en/reefcontrol.md#probe-management-add--replace--remove)): de kaart volgt vanzelf.

## 12V-poorten

<img src="../img/rscontrol/zone_5.png"/>

---

Elke 12V-poort van de hub heeft haar tandwiel op de aansluiting en haar verbruik
erboven (een klik opent het more-info-venster). Bij een poort onder spanning licht de
aansluiting op. De Pro heeft twee poorten, waarbij het tandwiel van de tweede anders is
getekend; de Lite heeft er één.

<span>Een klik op het tandwiel <img src="../img/mdi/cog-1.png" width="5%"/> opent de instellingen van de poort: naam, schakelaar, toestand, type en verbruik, en daarna de modus-editor.</span>

<img src="../img/rscontrol/zone_5_dialog_port.png" width="50%"/>

Een poort wordt gestuurd zoals een [stopcontact van het stroomcentrum](reefcontrol-power.nl.md#stopcontact), met dezelfde
vier modi — **On**, **Off**, **Schedule** en **Sensor** — plus het **vermogen** dat ze
levert als ze aan staat, in %. Er wordt niets naar de hub gestuurd voordat u op **Save**
drukt. Een poort die nooit is geïnstalleerd, wordt bij het opslaan geïnstalleerd, zoals
de ReefBeat-app doet.

<span>Het prullenbakpictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> rechtsboven verwijdert de installatie van de poort, na bevestiging: ze gaat terug naar haar fabrieksinstellingen en verliest haar naam, schema en sonderegel.</span>

<img src="../img/rscontrol/zone_5_dialog_delete.png" width="50%"/>

## ATO

<img src="../img/rscontrol/zone_6.png"/>

---

Stuurt een 12V-poort een ATO-pomp aan — de ATO-kit van Red Sea, of een andere pomp die
een ATO-sonde volgt — dan wordt de pomp in haar reservoir getekend, verbonden met haar
poort. Zolang de poort onder spanning staat, stroomt er water uit de uitloop boven de
sump.

De ATO-kit van Red Sea zelf (een poort van het type `ato`, geïnstalleerd via de opties
van de integratie, _Install the ATO module_) vervangt het tandwiel van de poort door een
pomppictogram, dat de instellingen van de module opent: haar toestand en het volume van
vandaag, automatisch vullen, bewaking van het reservoir en het resterende volume, lengte
en hoogte van de slang, debiet van de pomp, meldingen en temperatuurlogboek. **Fill now**
start een handmatige vulbeurt, **Stop** stopt ze en **Resume** heft een storing op.
Zolang de module een storing meldt (pomp ontbreekt of blokkeert, reservoir leeg,
vulbeurt te lang, lek, defecte poort), is haar pictogram rood, knipperen de pomp en haar
kabel, en wordt de storing als alarm aan de samenvatting toegevoegd.

## Berichten

<img src="../img/rscontrol/zone_7.png"/>

---

Deze zone toont de laatste systeemberichten van de ReefControl, op twee regels:

- De grijze regel toont het **laatste bericht**.
- De roze regel toont het **laatste alarm**, voorafgegaan door het symbool ⚠.

Een klik op het pictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> wist het bijbehorende bericht.

Deze regels kunnen in de kaarteditor worden verborgen.

## Kaarteditor

<img src="../img/rscontrol/editor.png" width="50%"/>

---

Naast de twee berichtregels heeft de ReefControl twee opties:

- **Compact probes**: elke meting wordt getoond als een stip in de kleur van haar
  niveau in plaats van een situatiebalk. Een teken op de stip geeft aan aan welke kant
  van het gewenste bereik de meting ligt. Een klik op de stip opent de laatste 24 uur,
  net als de balk.
- **Probe slots**: de sondes staan in de volgorde waarin de hub ze opsomt. Een sonde kan
  ook aan een vaste plaats van de uitbreidingsboxen worden toegewezen, zodat de kaart
  overeenkomt met hoe de sondes echt zijn aangesloten. **Auto** geeft ze terug aan de
  volgorde van de hub.

---

[← Terug naar de hoofdpagina](README.nl.md)
