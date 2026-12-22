[← Terug naar de hoofdpagina](README.nl.md)

# ReefMat

ReefMat met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/yyNyUSitb1E/0.jpg)](https://www.youtube.com/watch?v=yyNyUSitb1E)

De ReefMat-kaart is verdeeld in 7 zones:

1. Configuratie / wifi
2. Toestanden
3. Informatie over de rol (totale gebruikte lengte, resterende lengte, einde van de rol, modus…)
4. Handmatig/automatisch doorrollen
5. Sensor
6. Gepland doorrollen
7. Verbruiksgrafiek per week / maand

<img src="../img/rsmat/rsmat_zones.png"/>

De achtergrondafbeelding verandert met het verbruik van de rol, met 5 verschillende afbeeldingen:

<table>
  <tr>
    <td align="center"><img src="../img/rsmat/RSMAT_100_BASE.png" width="100%"/><br/><b>0%</b></td>
    <td align="center"><img src="../img/rsmat/RSMAT_75_BASE.png" width="100%"/><br/><b>25%</b></td>
    <td align="center"><img src="../img/rsmat/RSMAT_50_BASE.png" width="100%"/><br/><b>50%</b></td>
  </tr>
  <tr>
    <td align="center"><img src="../img/rsmat/RSMAT_25_BASE.png" width="100%"/><br/><b>75%</b></td>
    <td align="center"><img src="../img/rsmat/RSMAT_0_BASE.png" width="100%"/><br/><b>100%</b></td>
    <td></td>
  </tr>
</table>

## Configuratie / wifi

<img src="../img/rsmat/zone_1.png"/>

---

<span>Klik op het pictogram <img src="../img/rsdose/cog_icon.png" width="30" /> voor de algemene configuratie van de ReefMat.</span>

<img src="../img/rsmat/zone_1_dialog_configuration.png"/>

<span>Klik op het pictogram <img src="../img/rsdose/wifi_icon.png" width="30" /> voor de netwerkinstellingen.</span>

<img src="../img/rsmat/zone_1_dialog_wifi.png"/>

## Toestanden

<img src="../img/rsmat/zone_2.png"/>

---

<span>De onderhoudsschakelaar <img src="../img/mdi/mdi_account-wrench.png" width="20"/> schakelt naar de onderhoudsmodus.</span>

 <img  src="../img/rsmat/maintenance.png"/>

<span>De aan/uit-schakelaar <img src="../img/mdi/mdi_power-plug.png" width="20"/> zet de ReefMat aan of uit.</span>

 <img  src="../img/rsmat/off_mode.png"/>

## Informatie over de rol

<img src="../img/rsmat/zone_3.png"/>

---

Deze zone toont de actuele toestand van de filterrol, van boven naar beneden:

- De **totale gebruikte lengte** sinds het begin van de rol (bovenaan, in rood)
- De **resterende lengte** in het midden, in rood. Is de rol leeg, dan verschijnt in plaats daarvan een knipperend pictogram <img src="../img/mdi/mdi_paper-roll.png" width="20"/> en biedt een venster aan om de rol te vervangen.

<img src="../img/rsmat/zone_3_dialog_new_roll.png"/>

- Het **aantal resterende dagen** tot het einde van de rol, geschat uit het gemiddelde dagverbruik (in zwart)
- Het **gemiddelde dagverbruik** in cm (linksonder)
- De huidige **werkingsmodus**: Auto, Maintenance, Off… (onder het RedSea-logo)
- Het **verbruikspercentage van de rol** (cirkelboog, rechtsonder)

Wordt er een afwijking gedetecteerd, dan verandert het RedSea-logo in een knipperend pictogram <img src="../img/mdi/mdi_alert-decagram.png" width="20"/>.
Een klik op dit alarm opent het venster van de afwijking:

<img src="../img/rsmat/alert.png"/>
<img src="../img/rsmat/zone_3_dialog_alert.png" />

Een knipperend pictogram <img src="../img/mdi/mdi_fast-forward-outline.png" width="20"/> verschijnt naast de totale gebruikte lengte als de rol op hol slaat: over het bewakingsvenster is er meer vlies afgerold dan de drempel toelaat. Het is het alarm van de `redsea`-integratie (**Runaway Consumption**), dus het telt ook mee in het [gemeenschappelijke alarm](alarms-parameters.nl.md) van het rif. Een klik erop opent de bewaking: wat het venster heeft gemeten, zijn drempel en zijn lengte, beide aanpasbaar. Hetzelfde venster is te openen vanuit de instellingen van de mat als er geen alarm is.

Controleer eerst niet de mat, maar wat het water onder de rol tegenhoudt — een verstopte zak actieve kool, een filterzak, een geblokkeerde retour: het apparaat ziet alleen het water boven de mat stijgen en blijft doorrollen.

## Handmatig/automatisch doorrollen

<img src="../img/rsmat/zone_4.png"/>
<img src="../img/rsmat/zone_4_auto_off.png"/>

---

Met deze zone bestuurt u het doorrollen.

Van links naar rechts:

- De knop <img src="../img/mdi/mdi_send.png" width="20"/> start het **handmatig doorrollen** over de lengte die in het midden staat.
- De getoonde **lengte** (in cm) is de waarde die wordt verstuurd als u op de knop drukt. Een klik op dit getal opent het venster om ze te wijzigen.

<img src="../img/rsmat/zone_4_dialog_manual_advance.png"/>

- De **knop voor automatisch doorrollen** <img src="../img/mdi/mdi_autorenew.png" width="20"/> <img src="../img/mdi/mdi_autorenew-off.png" width="20"/> zet het automatisch doorrollen aan of uit.

## Sensor

<img src="../img/rsmat/zone_5.png"/>

---

Deze zone toont de toestand van de niveausensor.

Er zijn drie mogelijke toestanden:

| Toestand            | Afbeelding                                                      |
| ------------------- | --------------------------------------------------------------- |
| Sensor aangesloten  | <img src="../img/rsmat/RSMAT_SENSOR_PLUGGED.png" width="80"/>   |
| Sensor losgekoppeld | <img src="../img/rsmat/RSMAT_SENSOR_UNPLUGGED.png" width="80"/> |
| Vuile sensor        | <img src="../img/mdi/mdi_liquid-spot.png" width="80"/>          |

## Gepland doorrollen

<img src="../img/rsmat/zone_6.png"/>

---

Deze knop <img src="../img/mdi/mdi_auto-mode_red.png" width="20"/><img src="../img/mdi/mdi_auto-mode_black.png" width="20"/> toont de toestand van het geplande doorrollen; een klik erop laat u de planning wijzigen.

<img src="../img/rsmat/zone_6_dialog_schedule.png"/>

## Verbruiksgrafiek

<img src="../img/rsmat/zone_7.png"/> 
<img src="../img/rsmat/monthly.png"/>

---

Deze zone toont een grafiek van het verbruik van de rol.
Een klik op de knop wisselt tussen de twee modi:

- **Weekly** toont het verbruik van de laatste 7 dagen.
- **Monthly** toont het verbruik van de laatste 30 dagen.

Een druk linksboven op de grafiek opent de gedetailleerde weergave in Home Assistant.

## Berichten

<img src="../img/rsmat/zone_8.png"/>

---

Deze zone toont de laatste systeemberichten van de ReefMat, op twee regels:

- De grijze regel toont het **laatste bericht**.
- De roze regel toont het **laatste alarm**, voorafgegaan door het symbool ⚠.

Een klik op het pictogram <img src="../img/mdi/mdi_delete-empty.png" width="20"/> wist het bijbehorende bericht.

Deze regels kunnen in de kaarteditor worden verborgen.

<img src="../img/rsmat/editor.png" />

---

[← Terug naar de hoofdpagina](README.nl.md)
