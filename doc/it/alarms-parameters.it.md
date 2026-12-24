[← Torna alla pagina principale](README.it.md)

# Allarme comune e parametri dell'acqua

Insieme alla Reef Card arrivano due piccole schede. Non richiedono di scegliere un dispositivo.

## Allarme comune (`custom:reef-alarms-card`)

Un solo indicatore per tutti gli allarmi della vasca: verde con **OK** finché tutto va bene, rosso con il numero di allarmi non appena uno è attivo. Un tocco elenca gli allarmi in corso, con il loro dispositivo e da quando; un tocco su uno di essi ne apre l'entità.

Un allarme è un sensore binario di un'integrazione della vasca (redsea, aquamedic, reeftank, reef_maintenance) la cui classe segnala un problema (problem, safety, moisture per una perdita, battery per una batteria scarica…) e che è attivo.

```yaml
type: custom:reef-alarms-card
title: Aquarium # optional
entities: # more alarms, from any integration
  - binary_sensor.sump_float
exclude: # alarms not to show
  - binary_sensor.reefdose_head_3_regulation_alarm
integrations: [redsea, reeftank] # optional, default: the reef integrations
device_classes: [problem, moisture] # optional
```

In una [vista acquario](aquarium.it.md), l'editor di scena lo aggiunge con **+ Allarme comune** (scheda Dispositivi): un segnaposto da collocare in qualsiasi punto dell'immagine (richiede reeftank con il ruolo `alarms`).

## Parametri dell'acqua (`custom:reef-parameters-card`)

Un grafico per ogni parametro seguito (KH, Ca, Mg, Fe…), tracciato sulle sue zone verde (desiderata), arancione (accettabile) e rossa (pericolo); l'ultimo valore prende il colore della sua zona.

Senza `parameters`, la scheda segue ciò che le integrazioni già gestiscono: prima i sensori di chimica dell'integrazione reeftank — la fonte di riferimento, dove viene registrato un test inserito a mano — poi una testa ReefDose in dosaggio assistito per una chimica che reeftank non copre. In entrambi i casi il grafico è tracciato dai risultati conservati dall'integrazione, e il pulsante ✎ li apre per aggiungerne uno a una data passata, correggerlo o eliminarlo. Qualsiasi altra entità (un test registrato da un'automazione, un risultato ICP…) è tracciata dalla cronologia.

### Seguire un solo acquario

Con `aquarium`, la scheda segue solo quella vasca: i sensori di chimica registrati per essa e le teste ReefDose che vi sono collocate, mai quelli di un'altra. L'editor visuale elenca gli acquari e scrive il loro **id**, non il nome: rinominare una vasca — o un'entità — non cambia nulla. Il titolo porta allora il nome dell'acquario, salvo diversa indicazione di `title`.

`parameters` viene allora letto come **modifiche** da fondere sulla lista dell'acquario: una fonte propria, un `name`, dei `ranges` o `hide: true` per togliere una chimica. Una chimica testata per la prima volta appare da sola, e la configurazione contiene solo ciò che avete cambiato.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Senza `aquarium`, la lista sostituisce i valori predefiniti, come sempre, e le chimiche di tutti gli acquari sono mescolate nella stessa scheda.

```yaml
type: custom:reef-parameters-card
title: Water tests # optional
days: 90 # window of the charts (default 90)
parameters:
  - parameter: kh
    entity: sensor.reefdose_head_1_last_test_result
  - parameter: fe
    entity: sensor.iron_tests
    name: Iron
    ranges: [0.002, 0.005, 0.02, 0.05] # acceptable low, desired low, desired high, acceptable high
```

`ranges` è facoltativo per `kh ca mg k no2 no3 po4 i fe salinity ph`, che hanno zone usuali; l'attributo `ranges` dell'entità prevale quando esiste.

### Barra o indicatore, colori, acqua

Queste opzioni valgono per tutta la scheda e sono tutte nell'editor visuale:

| Opzione         | Valori                                           | Effetto                                                                                                                               |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (predefinito), `gauge`                     | Una barra con un cursore, o un quadrante con una lancetta                                                                             |
| `columns`       | automatico (predefinito), da `1` a `6`           | Riquadri affiancati, semplificati quando sono stretti; sul telefono, quanti ce ne stanno. Automatico: due, uno sul telefono           |
| `water`         | automatico (predefinito), `marine`, `freshwater` | Acqua per cui valgono i limiti predefiniti. Automatico: l'acqua dell'acquario seguito; senza acquario, barriera                       |
| `stats`         | `true` (predefinito), `false`                    | Minimo, media e massimo sulla finestra, gli estremi con la loro data                                                                  |
| `graph_fill`    | `true` (predefinito), `false`                    | L'area sotto le curve è ombreggiata con i colori delle zone                                                                           |
| `colors`        | cinque colori                                    | Colori delle zone: pericolo basso, accettabile basso, desiderato, accettabile alto, pericolo alto. `null` mantiene il colore del tema |

Un parametro può avere i propri `ranges` e `colors`: nell'editor ogni colore sta tra i limiti della sua zona, e ↺ riporta ai valori predefiniti.

```yaml
type: custom:reef-parameters-card
display_style: gauge
water: freshwater
colors: ["#039be5", "#4fc3f7", null, null, null] # blue when too low
parameters:
  - chemistry: temperature
    source: sensor.seneye_temperature
    ranges: [27, 27.4, 28, 28.5]
  - chemistry: par
    source: sensor.seneye_par
```

La curva prende il colore della zona di ciascuno dei suoi valori, non quello dell'ultimo.

In acqua dolce, `temperature ph kh no2 no3 po4 o2` hanno limiti usuali propri e `nh3 nh4` mantengono i loro; gli altri sono mostrati senza zone finché non date loro dei `ranges`. I limiti predefiniti seguono l'unità del sensore (NH4 in ppb o ppm, °C o °F); i `ranges` che scrivete sono in quell'unità.

`par`, `lux` e `kelvin` (luce) non hanno limiti usuali: dipendono dai coralli e dall'ora. Date loro dei `ranges` per ottenere un indicatore.

### Dimensioni (card-mod)

L'altezza del grafico e della barra, e la dimensione del valore, si cambiano con [card-mod](https://github.com/thomasloven/lovelace-card-mod). Lasciate `ha-card` all'inizio di ogni regola: senza, prevalgono gli stili della scheda.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* grafico */
    ha-card .gauge { height: 18px; } /* barra */
    ha-card .value b { font-size: 34px; } /* valore */
```

### Ordine dei parametri

Nell'editor visuale le chimiche seguite sono elencate per prime, nell'ordine della scheda: trascinatele per la maniglia (o usate i pulsanti ▲ ▼ quando Home Assistant non ha caricato il suo componente di ordinamento). Con un acquario, l'ordine è scritto in `order`; le chimiche che non cita vengono dopo, così una chimica testata per la prima volta appare comunque, in fondo. Senza acquario, l'ordine di `parameters` è quello della scheda.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

L'indicatore non scende mai sotto lo zero quando i limiti di una chimica sono tutti positivi (una concentrazione).
