[← Terug naar de hoofdpagina](README.nl.md)

# ReefDose

ReefDose met ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/Qee5LH0T9wQ/0.jpg)](https://www.youtube.com/watch?v=Qee5LH0T9wQ)

De ReefDose-kaart is verdeeld in 6 zones:

1. Configuratie / wifi
2. Toestanden
3. Handmatig doseren
4. Kopconfiguratie en schema
5. Beheer van de supplementen
6. Wachtrij van de komende doses

<img src="../img/rsdose/rsdose4_ex1.png"/>

## Configuratie / wifi

<img src="../img/rsdose/zone_1.png"/>

---

<span>Klik op het pictogram <img src="../img/rsdose/cog_icon.png" width="30" /> voor de algemene configuratie van de ReefDose.</span>

<img src="../img/rsdose/zone_1_dialog_config.png"/>

<span>Klik op het pictogram <img width="30px" src="../img/rsdose/wifi_icon.png"/> voor de netwerkinstellingen.</span>

<img src="../img/rsdose/zone_1_dialog_wifi.png"/>

## Toestanden

 <img src="../img/rsdose/zone_2.png"/>

---

<span>De onderhoudsschakelaar <img width="30px" src="../img/rsdose/zone_2_maintenance.png"/> zet het apparaat in de onderhoudsmodus.</span>

 <img  src="../img/rsdose/maintenance_view.png"/>

<span>De aan/uit-schakelaar <img width="30px" src="../img/rsdose/zone_2_off.png"/> zet de ReefDose aan of uit.</span>

 <img  src="../img/rsdose/off_view.png"/>

## Handmatig doseren

<img src="../img/rsdose/zone_3.png"/>

---

<span>De knop <img src="../img/rsdose/zone_3_manula_config_button.png"/> toont de standaard handmatige dosis van deze kop. Een klik opent het configuratievenster van deze dosering.</span>

<img src="../img/rsdose/zone_3_dialog_manual_dose_without.png"/>

In de kaarteditor kunt u snelkoppelingen toevoegen:

<img src="../img/rsdose/editor.png"/>

Kop 1 biedt bijvoorbeeld 2, 5 en 10 mL als snelkoppelingen aan.

Deze waarden verschijnen bovenaan het venster. Een klik op een snelkoppeling geeft opdracht om de ingestelde waarde te doseren.

<img src="../img/rsdose/zone_3_dialog_manual_dose.png"/>

<span>De knop voor handmatig doseren <img src="../img/rsdose/zone_3_manual_button.png"/> geeft opdracht om de standaardwaarde te doseren die er vlak boven staat: <img src="../img/rsdose/zone_3_manual_dose.png"/>, in dit voorbeeld 10 mL.
</span>

## Kopconfiguratie en schema

 <img src="../img/rsdose/zone_4.png"/>

---

In deze zone bekijkt en wijzigt u het huidige schema van een kop.

- De gekleurde ring toont welk percentage van de dagdosis al is toegediend.
- Het gele getal bovenaan is het totaal van de handmatige doses van vandaag.
- Het middelste deel toont het toegediende volume tegenover het totale geprogrammeerde dagvolume.
- Het blauwe onderste deel toont het aantal toegediende doses tegenover het totaal van de dag (voorbeeld: 14/24 voor blauw, omdat het een uurschema is en deze schermafbeelding om 14:15 is gemaakt). Paars en groen tonen 0/0 omdat deze doses om 8:00 gepland zijn maar de integratie na 8:00 is gestart: vandaag komen er dus geen doses.
- Lang indrukken op een van de 4 koppen zet ze aan of uit.
- Een klik op een kop opent het schemavenster.
  Daar kunt u de leiding vullen, de kop opnieuw kalibreren, en de dagdosis en haar schema wijzigen. Vergeet niet het schema op te slaan voordat u sluit.

  <img src="../img/rsdose/zone_4_dialog_schedule.png"/>

### Doseerregeling

De kopconfiguratie bevat de **doseerregeling** van de [redsea-integratie](https://github.com/Elwinmage/ha-reefbeat-component/blob/main/doc/en/reefdose.md#dose-regulation):

- **Assisted dosing** (geassisteerde dosering): de knop **Assisted dosing** opent een venster met de grafiek van uw testresultaten, de invoer van een nieuw resultaat, de voorgestelde dosis om toe te passen of te weigeren, en de instellingen van de berekening. Niets bereikt de doseerpomp voordat u de dosis toepast.

  <img src="../img/rsdose/assisted_dose_dialog.png" width="300"/> <img src="../img/rsdose/assisted_dose_settings.png" width="300"/>

  Het venster toont de geldende dosis (alleen lezen) vlak boven de voorgestelde. Een testresultaat kan worden ingetypt, of afgelezen op de spuit van een testkit: kies de kit (Red Sea, Salifert, Colombo…) en typ ofwel het verbruikte reagens, ofwel wat er in de spuit van 1 mL overblijft (0,35 mL over = 0,65 mL verbruikt); het resultaat wordt berekend. De knop **Test results** toont de lijst van de resultaten, om er een op een eerdere datum toe te voegen, te verbeteren of te verwijderen; de grafiek volgt meteen. Een supplement dat door geen enkele test wordt gestuurd (Red Sea NO3:PO4-X, voeding) biedt geen geassisteerde dosering, en zijn sterkte is grijs. Een toegepaste dosis is zichtbaar in het schema van de kop als u ernaar terugkeert.

  Van de watertest tot de pomp: KH door titratie, jodium met een kleurenkaart, daarna met [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), die het flesje in plaats van het oog afleest en de waarde doorstuurt (voorbeeldwaarden):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Geassisteerd doseren op een ReefDose, een Reefdoser EVO en een Chihiros-pomp"/>

- **Brine** (pekel): de kop wordt alleen door Home Assistant gestuurd, met handmatige doses, dus de configuratie toont de pekel in plaats van het schema: de saliniteit van de laatste week, toestand en alarm, geplande pekel, controle met de refractometer en instellingen. In de hoofdweergave tonen de ring en het middelste label de vandaag gedoseerde pekel tegenover de geplande, en het onderste label de saliniteit.

  <img src="../img/rsdose/brine_head.png" width="300"/> <img src="../img/rsdose/brine_status.png" width="300"/> <img src="../img/rsdose/brine_settings.png" width="300"/>

### Dosisgeschiedenis

Staat de doseerpomp in de [Poseidon-modus](https://github.com/Elwinmage/ha-reefbeat-component/blob/main/doc/en/poseidon.md#poseidon-mode), dan krijgt de configuratie van een kop een knop **Dose history**: de doses van de kop, de recentste eerst, per dag, met begin, einde, duur, volume en type (gepland, handmatig, compensatie). De laatste 24 uur, 7 of 31 dagen, of alles wat bewaard is, met het totale volume van de periode. Een begin met "≈" is geschat uit het debiet van de kop.

## Beheer van de supplementen

 <img src="../img/rsdose/zone_5.png"/>

---

Met deze zone beheert u de supplementen.
Is er al een supplement opgegeven, dan opent een klik erop het configuratievenster, waar u:

- het supplement kunt verwijderen (prullenbakpictogram rechtsboven)
- de totale inhoud van het reservoir kunt opgeven
- het werkelijke volume van het supplement kunt opgeven
- kunt kiezen of het resterende volume wordt bijgehouden. Een klik op de snelkoppelingen bovenaan schakelt dat in en zet de standaardwaarden voor een vol reservoir.
- de weergavenaam van het supplement kunt wijzigen.

 <img src="../img/rsdose/zone_5_dialog_container.png"/>

Is er geen supplement aan een kop gekoppeld, dan voegt u er een toe door op het reservoir met een '+' te klikken (kop 4 in ons voorbeeld).

<img src="../img/rsdose/zone_5_add_container.png"/>

Volg daarna de instructies:

<img src="../img/rsdose/zone_5_dialog_add.png"/>

### Supplementen

Hier is de lijst van de ondersteunde afbeeldingen van supplementen, gegroepeerd per merk. Staat er bij het uwe een ❌, dan kunt u de toevoeging ervan [hier](https://github.com/Elwinmage/reeftech-catalog/issues/new?labels=supplement) aanvragen.

<details>
<summary><b>ATI &nbsp; <sup>2/2 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Essential Pro 1</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/ati-essential-pro-1/image.webp'/></td></tr>
<tr><td>✅</td><td>Essential Pro 2</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/ati-essential-pro-2/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>Aqua Forest &nbsp; <sup>3/9 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Ca Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/aqua-forest-ca-plus/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Calcium </td></tr>
<tr><td>❌</td><td colspan='2'>Component 1+</td></tr>
<tr><td>❌</td><td colspan='2'>Component 2+</td></tr>
<tr><td>❌</td><td colspan='2'>Component 3+</td></tr>
<tr><td>❌</td><td colspan='2'>KH Buffer</td></tr>
<tr><td>✅</td><td>KH Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/aqua-forest-kh-plus/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Magnesium</td></tr>
<tr><td>✅</td><td>Mg Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/aqua-forest-mg-plus/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>BRS &nbsp; <sup>0/4 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>Liquid Calcium</td></tr>
<tr><td>❌</td><td colspan='2'>Liquid alkalinity</td></tr>
<tr><td>❌</td><td colspan='2'>Magnesium Mix</td></tr>
<tr><td>❌</td><td colspan='2'>Part C</td></tr>
</table>
</details>

<details>
<summary><b>Brightwell &nbsp; <sup>0/12 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>Calcion</td></tr>
<tr><td>❌</td><td colspan='2'>Ferrion</td></tr>
<tr><td>❌</td><td colspan='2'>Hydrate - MG</td></tr>
<tr><td>❌</td><td colspan='2'>KoralAmino</td></tr>
<tr><td>❌</td><td colspan='2'>Koralcolor</td></tr>
<tr><td>❌</td><td colspan='2'>Liquid Reef</td></tr>
<tr><td>❌</td><td colspan='2'>Potassion</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Code A</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Code B</td></tr>
<tr><td>❌</td><td colspan='2'>Replenish</td></tr>
<tr><td>❌</td><td colspan='2'>Restore</td></tr>
<tr><td>❌</td><td colspan='2'>Strontion</td></tr>
</table>
</details>

<details>
<summary><b>DIY &nbsp; <sup>1/1 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Brine</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/diy-brine/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>ESV &nbsp; <sup>0/5 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>B-Ionic Component 1</td></tr>
<tr><td>❌</td><td colspan='2'>B-Ionic Component 2</td></tr>
<tr><td>❌</td><td colspan='2'>B-Ionic Magnesium</td></tr>
<tr><td>❌</td><td colspan='2'>Transition elements </td></tr>
<tr><td>❌</td><td colspan='2'>Transition elements plus</td></tr>
</table>
</details>

<details>
<summary><b>Fauna Marine &nbsp; <sup>0/11 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>Amin</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light  trace 1</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light  trace 2</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light  trace 3</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light Ca</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light KH</td></tr>
<tr><td>❌</td><td colspan='2'>Balling light Mg</td></tr>
<tr><td>❌</td><td colspan='2'>Blue trace elements</td></tr>
<tr><td>❌</td><td colspan='2'>Green trace elements</td></tr>
<tr><td>❌</td><td colspan='2'>Min S</td></tr>
<tr><td>❌</td><td colspan='2'>Red trace elements</td></tr>
</table>
</details>

<details>
<summary><b>LCA &nbsp; <sup>25/25 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Advanced Red</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-advanced-red/image.webp'/></td></tr>
<tr><td>✅</td><td>All-in-One Premium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-all-in-one-premium/image.webp'/></td></tr>
<tr><td>✅</td><td>All-in-One Premium+</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-all-in-one-premium-plus/image.webp'/></td></tr>
<tr><td>✅</td><td>All-in-One Shrimp Safe</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-all-in-one-shrimp-safe/image.webp'/></td></tr>
<tr><td>✅</td><td>Biostim</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-biostim/image.webp'/></td></tr>
<tr><td>✅</td><td>Carbon Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-carbon-plus/image.webp'/></td></tr>
<tr><td>✅</td><td>GH Booster Planted</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-gh-booster-planted/image.webp'/></td></tr>
<tr><td>✅</td><td>Iron DTPA</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-iron-dtpa/image.webp'/></td></tr>
<tr><td>✅</td><td>KH Booster</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-kh-booster/image.webp'/></td></tr>
<tr><td>✅</td><td>Low Tech Complete</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-low-tech-complete/image.webp'/></td></tr>
<tr><td>✅</td><td>Macro Mix NPK</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-macro-mix-npk/image.webp'/></td></tr>
<tr><td>✅</td><td>Micro Mix Premium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-micro-mix-premium/image.webp'/></td></tr>
<tr><td>✅</td><td>Micro Mix Shrimp Safe</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-micro-mix-shrimp-safe/image.webp'/></td></tr>
<tr><td>✅</td><td>NP Free</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-np-free/image.webp'/></td></tr>
<tr><td>✅</td><td>Nitrogen</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-nitrogen/image.webp'/></td></tr>
<tr><td>✅</td><td>PPS Pro</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-pps-pro/image.webp'/></td></tr>
<tr><td>✅</td><td>Pest Protect</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-pest-protect/image.webp'/></td></tr>
<tr><td>✅</td><td>Phosphorus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-phosphorus/image.webp'/></td></tr>
<tr><td>✅</td><td>Potassium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-potassium/image.webp'/></td></tr>
<tr><td>✅</td><td>Purify</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-purify/image.webp'/></td></tr>
<tr><td>✅</td><td>Purify + Protect</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-purify-protect/image.webp'/></td></tr>
<tr><td>✅</td><td>Purify Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-purify-plus/image.webp'/></td></tr>
<tr><td>✅</td><td>Shrimp Mineral Premium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-shrimp-mineral-premium/image.webp'/></td></tr>
<tr><td>✅</td><td>Shrimp Vitality</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-shrimp-vitality/image.webp'/></td></tr>
<tr><td>✅</td><td>Tannin Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/lca-tannin-plus/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>Quantum &nbsp; <sup>7/7 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Aragonite A</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-aragonite-a/image.webp'/></td></tr>
<tr><td>✅</td><td>Aragonite B</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-aragonite-b/image.webp'/></td></tr>
<tr><td>✅</td><td>Aragonite C</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-aragonite-c/image.webp'/></td></tr>
<tr><td>✅</td><td>Bio Kalium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-bio-kalium/image.webp'/></td></tr>
<tr><td>✅</td><td>Bio Metals</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-bio-metals/image.webp'/></td></tr>
<tr><td>✅</td><td>Bio enhance</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-bio-enhance/image.webp'/></td></tr>
<tr><td>✅</td><td>Gbio Gen</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/quantum-gbio-gen/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>Red Sea &nbsp; <sup>14/17 🖼️</sup></b></summary>

<table>
<tr><td>✅</td><td>Bio Active (Colors D)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-bio-active-colors-d/image.webp'/></td></tr>
<tr><td>✅</td><td>Calcium (Foundation A)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-calcium-foundation-a/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Calcium (Powder)</td></tr>
<tr><td>✅</td><td>Iodine (Colors A)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-iodine-colors-a/image.webp'/></td></tr>
<tr><td>✅</td><td>Iron (Colors C)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-iron-colors-c/image.webp'/></td></tr>
<tr><td>✅</td><td>KH/Alkalinity (Foundation B)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-kh-alkalinity-foundation-b/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>KH/Alkalinity (Powder)</td></tr>
<tr><td>✅</td><td>Magnesium (Foundation C)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-magnesium-foundation-c/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Magnesium (Powder)</td></tr>
<tr><td>✅</td><td>NO3PO4-X</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-no3po4-x/image.webp'/></td></tr>
<tr><td>✅</td><td>Potassium (Colors B)</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-potassium-colors-b/image.webp'/></td></tr>
<tr><td>✅</td><td>Reef Energy Plus</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reef-energy-plus/image.webp'/></td></tr>
<tr><td>✅</td><td>ReefCare Part 1: Calcium & Magnesium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reefcare-part-1-calcium-magnesium/image.webp'/></td></tr>
<tr><td>✅</td><td>ReefCare Part 2: KH/Alkalinity &PH stabilizer</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reefcare-part-2-kh-alkalinity-ph-stabilizer/image.webp'/></td></tr>
<tr><td>✅</td><td>ReefCare Part 3: Iodine & Potassium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reefcare-part-3-iodine-potassium/image.webp'/></td></tr>
<tr><td>✅</td><td>ReefCare Part 4: Iron & Bioactive elements</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reefcare-part-4-iron-bioactive-elements/image.webp'/></td></tr>
<tr><td>✅</td><td>ReefCare Program</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/red-sea-reefcare-program/image.webp'/></td></tr>
</table>
</details>

<details>
<summary><b>Seachem &nbsp; <sup>0/9 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>Reef Calcium</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Carbonate</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Complete</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Fusion 1</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Fusion 2</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Iodine</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Plus</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Strontium</td></tr>
<tr><td>❌</td><td colspan='2'>Reef Trace</td></tr>
</table>
</details>

<details>
<summary><b>Triton &nbsp; <sup>0/4 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>Core7 elements 1</td></tr>
<tr><td>❌</td><td colspan='2'>Core7 elements 2</td></tr>
<tr><td>❌</td><td colspan='2'>Core7 elements 3A</td></tr>
<tr><td>❌</td><td colspan='2'>Core7 elements 3B</td></tr>
</table>
</details>

<details>
<summary><b>Tropic Marin &nbsp; <sup>6/14 🖼️</sup></b></summary>

<table>
<tr><td>❌</td><td colspan='2'>A Element</td></tr>
<tr><td>✅</td><td>All-For-Reef</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-all-for-reef/image.webp'/></td></tr>
<tr><td>✅</td><td>Amino Organic</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-amino-organic/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Balling A</td></tr>
<tr><td>❌</td><td colspan='2'>Balling B</td></tr>
<tr><td>❌</td><td colspan='2'>Balling C</td></tr>
<tr><td>✅</td><td>Bio-Magnesium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-bio-magnesium/image.webp'/></td></tr>
<tr><td>✅</td><td>Carbo Calcium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-carbo-calcium/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Elimi-NP</td></tr>
<tr><td>❌</td><td colspan='2'>K Element</td></tr>
<tr><td>❌</td><td colspan='2'>Liquid Buffer</td></tr>
<tr><td>✅</td><td>NP-Bacto-Balance</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-np-bacto-balance/image.webp'/></td></tr>
<tr><td>❌</td><td colspan='2'>Plus-NP</td></tr>
<tr><td>✅</td><td>Potassium</td><td><img style='width:20%;' src='https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items/tropic-marin-potassium/image.webp'/></td></tr>
</table>
</details>

<!-- supplements:end -->

---

[← Terug naar de hoofdpagina](README.nl.md)
