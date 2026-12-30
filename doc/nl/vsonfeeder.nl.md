[← Terug naar de hoofdpagina](README.nl.md)

# VSON-voederautomaat (gehackt)

De kaart bedient een VSON-visvoederautomaat waarvan de controller is vervangen door een ESP32 (Lolin S2 mini) met [ESPHome](https://esphome.io). De automaat behoudt zijn motor, zijn klepsensor en zijn voerniveausensor; de firmware voegt vijf voedertijdvakken en een schakelaar voor handmatig voederen toe.

<img src="../img/vsonfeeder/overview.png" width="400"/>

## De voederautomaat hacken

De voederautomaat (VSON WP8621 V1.2) wordt geopend en de originele printplaat vervangen door een ESP32: de bedrading van de motor, de klepsensor en de voerniveausensor, en het flashen, worden uitgelegd in deze thread van de Home Assistant-community: [VSON WP8621 V1.2 fish feeder](https://community.home-assistant.io/t/vson-wp8621-v12-fish-feeder/759621).

## Firmware

De ESPHome-configuratie staat in [doc/esphome/vson-fish-feeder.yaml](../esphome/vson-fish-feeder.yaml). Zet uw sleutels en wachtwoorden in `secrets.yaml` (`fish_feeder_api_key`, `fish_feeder_ota_password`, `fish_feeder_ap_password`, plus `wifi_ssid` en `wifi_password`).

ESPHome-apparaten hebben geen identificatie waarop de kaart kan vertrouwen, dus de automaat wordt herkend aan de **projectnaam** die zijn firmware opgeeft:

```yaml
esphome:
  project:
    name: "vson.fish_feeder"
    version: "1.2.0"
```

Home Assistant maakt er de fabrikant (`vson`) en het model (`fish_feeder`) van het apparaat van. Na het flashen verschijnt de voederautomaat in de apparaatkeuze van de kaart. Elk ander ESPHome-apparaat wordt genegeerd.

De entiteiten worden gevonden aan het einde van hun entiteits-id, dus u kunt het apparaat vrij hernoemen. Behoud de entiteitsnamen van de firmware (`Manual Feed`, `Open/Close Sensor`, `Food Level Sensor`, `Slot 1`…`Slot 5`, `Portion slot 1`…`Portion slot 5`).

## De weergave

De kaart is verdeeld in 2 zones:

1. De voederautomaat
2. De voedertijdvakken

### 1. De voederautomaat

De afbeelding volgt de sensoren:

|                | Voorraad OK                                                                | Voorraad laag                                                               |
| -------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Klep dicht** | <img src="../../src/img/esphome/VSONFEEDER/closed_full.webp" width="120"/> | <img src="../../src/img/esphome/VSONFEEDER/closed_empty.webp" width="120"/> |
| **Klep open**  | <img src="../../src/img/esphome/VSONFEEDER/open_full.webp" width="120"/>   | <img src="../../src/img/esphome/VSONFEEDER/open_empty.webp" width="120"/>   |

- Zolang de klep open is (of de motor draait), vallen er korrels uit.
- Er zijn vier dingen op de automaat geplakt, vervormd om zijn vlakken te volgen:
  - op de voorkant, boven de klep, toont een klein scherm de **uptime** van de controller (een klik opent de sensor);
  - op het glas van het deksel **knippert** een rode waarschuwing als de voerniveausensor een lage voorraad meldt (een klik opent de sensor);
  - op de rechterkant staan de **voederbeurten van de dag**: grijs en doorgestreept als hun uur voorbij is, de volgende in oranje, de latere in groen. Alleen de uren bepalen welke voorbij zijn: de firmware houdt niet bij welke porties zijn gegeven;
  - lager op de rechterkant staat de knop **herstarten**: een eerste tik zet hem op scherp (hij wordt oranje), een tweede tik binnen 3 seconden herstart de controller.
- Een klik op de afbeelding opent de klepsensor.
- Het pictogram <img src="https://raw.githubusercontent.com/Templarian/MaterialDesign/master/svg/wrench-clock.svg" width="16"/> rechtsboven opent de onderhoudstaken van de voederautomaat, als hij er heeft.

<img src="../img/vsonfeeder/feeding.png" width="400"/>

### 2. De voedertijdvakken

- **Volgende voederbeurt**: het uur van het volgende tijdvak, de tijd tot dan en de porties.
- **Tijdvakken**: de vijf tijdvakken van de firmware. Het uur wijzigt u ter plaatse (`time.set_value`), de porties met de knoppen − en + (`number.set_value`, 0 tot 10). Een tijdvak met 0 porties staat uit en is grijs. Het volgende tijdvak is gemarkeerd.
- Een tijdvak met hetzelfde uur als een eerder tijdvak is doorgestreept: de firmware slaat het over terwijl het eerste nog voedert.
- **Porties per dag**: de porties die per dag echt worden gegeven.
- **Nu voederen**: geeft één portie (zet de schakelaar `Manual Feed` aan; de firmware zet hem weer uit zodra de klep weer dicht is).

<img src="../img/vsonfeeder/reserve_low.png" width="300"/>

Kan Home Assistant de controller niet bereiken, dan wordt de afbeelding grijs en staat in de titel _Unreachable_.

# VSON-voederautomaten via de cloud (WP8621, WP8615)

Een voederautomaat met de originele firmware wordt via de VSON-cloud aangestuurd met [ha-vson-component](https://github.com/Elwinmage/ha-vson-component). Zodra de integratie is geïnstalleerd, verschijnt hij in de apparaatkiezer van de kaart.

De **WP8621** heeft de hierboven beschreven weergave, zonder de voedertijdvakken: een schakelaar voor het schema, een knop **Feed now** en de firmwareversie op de voorkant. De **WP8615** heeft twee uitgangen, elk met een eigen blok:

- **Last feeding**: datum en tijd volgens de voederautomaat.
- **Schedule**: schakelt het geplande voeren van deze uitgang in of uit. De tijden stelt u in de VSON-app in.
- **Feed now**: geeft één portie uit deze uitgang; het voer valt aan de bijbehorende kant.

<img src="../img/vsonfeeder/wp8615.png" width="500"/>
