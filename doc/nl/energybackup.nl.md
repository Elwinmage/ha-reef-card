[← Terug naar de hoofdpagina](README.nl.md)

# Noodstroomvoorziening

De kaart tekent de energiestromen van [reefbeatEnergyBackup](https://github.com/Elwinmage/reefbeatEnergyBackup): het lichtnet, de batterij, het aquarium en tot vier pompen met hun snelheid.

<img src="../img/energybackup/overview.png"/>

De service publiceert haar sensoren via MQTT, dus haar apparaat (standaard `Reef Battery Backup`) verschijnt in de apparaatkeuze van de kaart zodra Home Assistant het heeft ontdekt. Verder hoeft u niets te configureren: de kaart vindt de sensoren en de pompen zelf.

## Power Flow Card Plus

De stromen worden getekend door [Power Flow Card Plus](https://github.com/flixlix/power-flow-card-plus), een aparte kaart die u vanuit de Marketplace moet installeren. Zolang ze ontbreekt, toont de weergave een link die haar in HACS opent:

<img src="../img/energybackup/install.png"/>

De stromen nemen de plaats van dat paneel in zodra de kaart geladen is. Haar configuratie wordt door de reef-kaart geschreven: er is geen YAML voor `power-flow-card-plus`, geen template-sensor en geen `config-template-card` nodig.

Met Power Flow Card Plus 0.5.0 of nieuwer volgen de stromen de bekabeling van de noodstroomvoorziening (`topology: battery_hub`): de batterij zit tussen de lader en de pompen, dus het lichtnet voedt de batterij en de batterij voedt het aquarium. Een oudere versie tekent haar standaardindeling, met een lijn lichtnet → aquarium.

## De weergave

De kaart is verdeeld in 5 zones:

1. Titel en onderhoud
2. Lichtnet
3. Batterij
4. Aquarium
5. Pompen

<img src="../img/energybackup/energybackup_zones.png"/>

Een klik op een knooppunt opent de bijbehorende entiteit.

## Titel en onderhoud

<img src="../img/energybackup/zone_1.png"/>

De naam van het apparaat. Het pictogram `mdi:wrench-clock` opent de onderhoudstaken van het apparaat (de ontlaadtest van de batterij), zoals in elke andere weergave.

## Lichtnet

<img src="../img/energybackup/zone_2.png"/>

Vermogen dat de lader levert. Tijdens een stroomuitval: **Outage** en hoelang die al duurt.

Het vermogen van de lader bestaat alleen met een Victron-lader. Zonder die lader zegt het knooppunt van het lichtnet alleen of er netspanning is, en toont het knooppunt van het aquarium wat de batterij levert: niets zolang het lichtnet er is, want de batterijmonitor ziet alleen de stroom van de batterij.

## Batterij

<img src="../img/energybackup/zone_3.png"/>

Laad- of ontlaadvermogen, laadtoestand.

## Aquarium

<img src="../img/energybackup/zone_4.png"/>

Wat de apparatuur verbruikt (lichtnet en batterij samen), met de resterende looptijd eronder.

## Pompen

<img src="../img/energybackup/zone_5.png"/>

Snelheid in %, richting van een stromingspomp, pictogram dat de snelheid volgt. Elke pomp draagt haar naam uit Home Assistant; bij een ReefRun-pomp de naam die de pomp zelf heeft gekregen. Het kanaal van een ReefRun waarop niets is aangesloten wordt weggelaten.

De pompen worden gezocht tussen de ReefWaves, de ReefRun-pompen en de Aqua Medic-pompen van de installatie. Standaard toont de weergave de pompen die de noodstroomservice aanstuurt (ze publiceert hun lijst, dus een pomp die met `configure.py` is toegevoegd of verwijderd volgt na een herstart van de service). Publiceert de service de lijst niet, dan worden de eerste pompen getoond die nog antwoorden, stromingspompen eerst. De stroomkaart tekent hoogstens vier pompen: hebt u er meer, vink dan in de kaarteditor aan welke u wilt tonen.

<img src="../img/energybackup/editor.png"/>

De keuze wordt bij de opties van het apparaat bewaard, als apparaat-id's van Home Assistant:

```yaml
type: custom:reef-card
device: reef_battery
conf:
  ENERGYBACKUP:
    devices:
      reef_battery:
        pumps:
          - 0a1b2c3d4e5f60718293a4b5c6d7e8f9
          - 9f8e7d6c5b4a39281706f5e4d3c2b1a0
```
