[← Terug naar de hoofdpagina](README.nl.md)

# Onderhoud

De onderhoudsweergave van ha-reef-card in actie:

[![Bekijk de video](https://img.youtube.com/vi/Ko46fHonOP4/0.jpg)](https://www.youtube.com/watch?v=Ko46fHonOP4)

<img src="../img/maintenance/overview.png"/>

Naast de weergaven per apparaat biedt de kaart een weergave **Onderhoud** die alle
onderhoudstaken van `ha-reefbeat-component`, `ha-reef-maintenance-component` en
`ha-aquamedic-component` verzamelt, alsof het hele onderhoud één apparaat was. De weergave zoekt
naar de markering die elk van hen op zijn entiteiten zet, niet naar een bepaalde integratie.

Elke taak wordt getoond als een voortgangsbalk die aangeeft hoeveel van het interval is
verstreken, in een kleur die van de resterende tijd afhangt:

| Kleur  | Betekenis                                                   |
| ------ | ----------------------------------------------------------- |
| Groen  | In orde                                                     |
| Oranje | Binnenkort (laatste 20% van het interval, minstens één dag) |
| Rood   | Te laat, het label wordt `+X d`                             |
| Grijs  | Nog nooit uitgevoerd (geen reset vastgelegd)                |

Taken kunnen worden gesorteerd **per apparaat** (gegroepeerd, met één kop per apparaat) of **op
vervaldatum** (een doorlopende lijst, de dringendste eerst). Nooit uitgevoerde taken staan altijd
achteraan. De werkbalk heeft twee filters: een selectievakje dat de taken verbergt die nog in
orde zijn, en een knop **Hide muted / Show muted** die de taken verbergt waarvan de
meldingsschakelaar uit staat. De knop begint in de stand "tonen", zodat een gedempte melding nooit
vanzelf een vervaldatum laat verdwijnen. Die beginstand is in de kaarteditor in te stellen (of met
`hide_muted` hieronder), en de knop heeft altijd voorrang.

Een klik op een rij opent het more-info-venster van Home Assistant voor de taak, en de ronde knop
rechts markeert de taak als gedaan (ze drukt op de onderliggende knopentiteit, precies zoals het
more-info-venster zou doen).

De weergave verschijnt alleen in de apparaatkeuze als er in uw installatie minstens één
onderhoudstaak bestaat. Nieuwe taken die aan de catalogus van de integratie worden toegevoegd
verschijnen vanzelf, zonder update van de kaart.

### Meldingen

Elke taak krijgt in de integratie ook een **meldingsschakelaar** (`switch.*_notify`, getoond als
"<naam van de taak> (notifications)"). Zet u hem uit, dan wordt alleen de melding over
achterstand van die taak gedempt, zonder haar planning te wijzigen: de voortgangsbalk loopt door,
de rij wordt gedimd en de bel gaat uit.

De bel rechts op elke rij bedient die schakelaar rechtstreeks. Ze wordt alleen getoond als de
integratie de schakelaar aanbiedt. Met `show_notify: false` verbergt u de bellen.

De blueprint voor de meldingen leest dezelfde instelling, dus een taak dempen in de kaart legt ook
de automatisering stil.

### Het interval wijzigen

De kalenderknop op elke rij klapt een schuifregelaar uit die naar de intervalentiteit van de taak
schrijft. De regelaar werkt in de eenheid die de integratie voor die taak opgeeft (dagen, weken of
maanden, gelezen uit de rol van de entiteit), en de integratie rekent ze om naar dagen voordat ze
wordt opgeslagen. De grenzen komen van de entiteit zelf, dus de kaart kan nooit een waarde buiten
het bereik schrijven. Er staat maar één regelaar tegelijk open. Met `show_interval: false` verbergt
u de knoppen.

### Filteren op apparaat

Standaard toont de weergave de taken van elk apparaat. Het blok **Filter by device** van de
kaarteditor beperkt dat: vink een of meer apparaten aan en alleen hun taken blijven over, ook in de
tellers.

<img src="../img/maintenance/editor_devices.png"/>

De lijst bevat één vermelding per controller, met het aantal taken ervan. Subapparaten (koppen van
een ReefDose, pompen van een ReefRun) worden bij hun controller gevoegd via de `via_device`-link
van het register van Home Assistant, dus **RSDose4** aanvinken behoudt de taken van alle vier de
koppen. Is niets aangevinkt, dan is er geen filter: elk apparaat wordt getoond, en dat is ook wat
de snelkoppeling **Show every device** herstelt.

De keuze wordt bewaard als apparaatnamen (zie `devices` hieronder), zodat de YAML leesbaar blijft.
Een met de hand geschreven naam omvat ook de subapparaten waarvan de naam ermee begint, voor
installaties waar `via_device` niet is opgegeven. Apparaten zonder naam vallen terug op hun
apparaat-id van Home Assistant.

### ReefRun-pompen

De subapparaten van een ReefRun heten "… pump 1" / "… pump 2", wat niets zegt over wat elke pomp
eigenlijk is. Biedt het apparaat zowel een sensor `type` als een sensor `model` aan, dan voegt de
kaart ze tussen haakjes toe: **ReefRun pump 1 (return 12000)**, **ReefRun pump 2 (skimmer 900)**.

Het type wordt vertaald, en van het model blijft alleen het getal achteraan over (`return-12000` ->
`12000`, `rsk-900` -> `900`), want het voorvoegsel herhaalt het type of is onduidelijk. Apparaten
die geen pomp zijn houden hun gewone naam.

## Pictogrammen

| Pictogram                                                                                                | Rol                                                                                                    |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| <img src="../img/mdi/mdi_check.png" width="20"/>                                                         | **Taak gedaan.** Markeert de taak als uitgevoerd en start het aftellen opnieuw.                        |
| <img src="../img/mdi/mdi_bell-ring.png" width="20"/> <img src="../img/mdi/mdi_bell-off.png" width="20"/> | **Dempen / dempen opheffen.** Bedient de meldingsschakelaar van die ene taak.                          |
| <img src="../img/mdi/mdi_calendar-edit.png" width="20"/>                                                 | **Het interval wijzigen.** Klapt een schuifregelaar uit die aan het interval van de taak is gekoppeld. |

## Editor

De beginstand van de filters, het apparaatfilter en de zichtbaarheid van de drie knoppen stelt u in
de kaarteditor in.

<img src="../img/maintenance/editor.png"/>

## Configuratie

```yaml
type: custom:reef-card
device: __maintenance__
maintenance:
  sort: due # "device" (default) or "due"
  devices: # only show the tasks of these devices (empty: all of them)
    - SIMU-RSDOSE4
    - SIMU-RSATO
  hide_ok: false # hide tasks that are neither overdue nor due soon
  hide_muted: false # hide tasks whose notifications are turned off
  warning_ratio: 0.2 # share of the interval displayed in orange
  show_reset: true # show the "mark as done" button on each row
  show_notify: true # show the mute/unmute bell on each row
  show_interval: true # show the interval editor button on each row
```

Alle sleutels van `maintenance` zijn optioneel. `sort` en `hide_ok` bepalen alleen de beginstand: de
gebruiker kan ze in de weergave zelf nog wijzigen. `devices` aanvaardt zowel apparaatnamen als
apparaat-id's van Home Assistant; een lege lijst (de standaard) schakelt het filter uit.

---

[← Terug naar de hoofdpagina](README.nl.md)
