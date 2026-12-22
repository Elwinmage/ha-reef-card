[← Torna alla pagina principale](README.it.md)

# Vista acquario

La vista acquario in azione:

[![Guarda il video](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Una seconda card, `custom:reef-aquarium-card`, mostra una foto della tua vasca con i suoi dispositivi ed entità, l'acqua illuminata dalle tue lampade e, se vuoi, pesci e coralli vivi. Richiede l'[integrazione ReefTank](https://github.com/Elwinmage/ha-reeftank-component), che conserva gli acquari e le loro immagini.

## La vista

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Non ci sono zone fisse come nelle viste dei dispositivi: posiziona i tuoi dispositivi e le tue entità dove vuoi sulla tua immagine.

- **Immagine**: la foto della vista, o l'acqua disegnata, tinta dalle tue lampade a partire dal livello `light`.
- **Dispositivi ed entità**: un tocco su un dispositivo apre la sua vista in questa card; su un'entità, la sua azione abituale. Un dispositivo può anche essere contornato sull'immagine (rettangolo, lazo o poligono) invece di apparire come miniatura.
- **Zone cliccabili**: un tocco su una zona cliccabile apre un'altra vista dell'acquario (la sump nel mobile, per esempio); il pulsante ← torna alla precedente.

## Primi passi

1. Aggiungete una **Reef Aquarium Card** a una plancia (`custom:reef-aquarium-card`).
2. Nel suo editor, create un acquario (**Nuovo acquario**), poi **Modifica la scena**.
3. **Viste**: caricate una foto della vasca, contornate l'acqua, tracciate la linea della sabbia e le rocce.
4. **Dispositivi** e **Luce e corrente**: posate dispositivi ed entità sull'immagine, posizionate le lampade.
5. **Fauna**: aggiungete pesci, invertebrati, coralli e piante, poi salvate.

Dalla foto alla vasca viva, circa due minuti ciascuno: contornare l'acqua e le rocce, aggiungere fauna e dispositivi, seguire le lampade, poi la vasca in House View. Una vasca d'acqua dolce:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Una vasca d'acqua dolce creata da una foto"/>

… e una vasca di barriera da 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Una vasca di barriera da 2000 L creata da una foto"/>

La configurazione della scheda contiene solo l'id dell'acquario; tutto il resto è conservato dall'integrazione:

```yaml
type: custom:reef-aquarium-card
aquarium: a1b2 # chosen in the card editor
render: static # optional: static, light or full; can only lower the aquarium's level
view: front # optional: the view to start on
adaptive_resolution: true # optional: lower the resolution of the fish and corals while the display cannot keep up
max_pixel_ratio: 0.75 # optional: cap of the resolution (pixels per screen pixel), e.g. on a wall tablet
show_fps: false # optional: frame rate, resolution and browser id in a corner
browsers: # optional: options per browser, by id or pattern with *; name a browser once with ?browser_id=<name> in the address
  "tablette-*": { render: light, max_pixel_ratio: 0.75 }
```

Con un account cloud ReefBeat, l'acquario del cloud precompila dimensioni, lampade e scorciatoie di alimentazione, e filtra i dispositivi Red Sea.

## L'editor di scena

Una finestra a schermo intero, aperta dall'editor della scheda, con sette schede:

### Acquario

<img src="../img/aquarium/editor_aquarium.png"/>

Nome, dimensioni, l'acquario cloud corrispondente, luce con cui sono state scattate le foto, livello di resa, oscurità dell'acqua di notte.

- **Volume d'acqua netto (L)**: Vasca e sump, senza rocce né sabbia. Usato dalla regolazione del dosaggio della ReefDose. → [Regolazione del dosaggio](reefdose.it.md#regolazione-del-dosaggio)

### Viste

<img src="../img/aquarium/editor_views.png"/>

Le immagini; per ogni acqua: contorno, linea della sabbia (davanti e dietro), rocce e loro profondità, zone cliccabili, sfondo disegnato e sue texture.

- **Sabbia e rocce**: traccia la linea della sabbia contro il vetro frontale (e contro la parete di fondo quando l'immagine mostra la superficie della sabbia) e contorna le rocce con la loro profondità: i pesci restano sopra la sabbia, nuotano dietro le rocce e quelli di fondo vi strisciano sopra.
- **Arredo disegnato**: quando la foto dell'acqua non è utilizzabile, l'acqua può essere disegnata (acqua, sabbia, texture di roccia del catalogo), mantenendo il resto dell'immagine.

### Dispositivi

<img src="../img/aquarium/editor_devices.png"/>

I vostri dispositivi ed entità per piano e area, trascinati sull'immagine.

Seleziona **Nascondi l'etichetta** per mostrare solo il valore e scegli il suo **Colore del testo**: l'etichetta resta nell'editor.

### Luce e corrente

<img src="../img/aquarium/editor_lights.png"/>

Le lampade che illuminano ogni acqua e la loro posizione; le pompe che muovono l'acqua.

- **Anteprima della luce**: selezionala per provare una temperatura di colore (da 9.000 a 23.000 K, la gamma della ReefLED) e un'intensità sull'immagine. Nulla viene inviato alle lampade.

### Fauna

<img src="../img/aquarium/editor_livestock.png"/>

Pesci, invertebrati, coralli e piante. Ogni gruppo si apre da solo — uno alla volta, le liste si allungano — e al suo interno una specie mostra solo la sua immagine e il suo nome, finché non la aprite con un clic per modificarla.

- **Invertebrati**: gamberetti, granchi, paguri, lumache, ricci, stelle marine... Ogni specie porta il supporto su cui vive, indicato accanto al nome: la sabbia, il vetro, la roccia, o fissa per sempre. Un gamberetto o una lumaca si sposta da sé; una specie **fissa** (tridacna, spirografo) è disegnata dove ne mettete il posto, e ondeggia con la corrente quando il catalogo ne dice la flessibilità. Un gambero pistola scava: di tanto in tanto lavora all'ingresso della tana e ne spinge fuori uno sbuffo di sabbia.
- **Comportamento**: banchi, nuotatori di acque libere, pesci di fondo, pesci che vivono attorno a un rifugio, ghiozzi che spuntano dalla tana; di notte i pesci si nascondono o riposano, sotto un velo che mantiene leggibile la vasca.
- **Specie**: pesci, invertebrati, coralli e piante vengono dal [catalogo ReefTank](https://github.com/Elwinmage/reeftank-catalog), scaricato e aggiornato dall'integrazione. L'editor li elenca con una miniatura; un nome assente dal catalogo nuota come un pesce generico.

### Alimentazione

<img src="../img/aquarium/editor_feeding.png"/>

Le entità che registrano un'alimentazione, e dove cade il cibo.

- **Punti di alimentazione**: un dispositivo o un'entità della scheda **Dispositivi** può essere un punto di alimentazione, dove si radunano i pesci. Farlo con un alimentatore aggiunge anche la sua entità di alimentazione alle fonti e vi lega il punto; ogni fonte elenca i suoi punti.

### Monitoraggio

<img src="../img/aquarium/editor_monitoring.png"/>

Le entità di pH, ORP, CO2 della stanza e test KH, ciò che segnala una calibrazione, le soglie degli allarmi e lo stato del monitoraggio.

Gli allarmi confrontano la vasca con la sua cronologia recente.

## Livelli di resa

Ogni acquario è reso a uno di tre livelli; una scheda può abbassarlo, ad esempio su un tablet a muro lento:

| Livello                | Mostra                          |
| ---------------------- | ------------------------------- |
| **Statico** (`static`) | immagine, dispositivi ed entità |
| **Luce** (`light`)     | più il colore delle lampade     |
| **Completo** (`full`)  | più pesci e coralli             |

Una foto del locale tecnico con i dispositivi in tempo reale è un ottimo acquario `static`.

## In House View

[House View](https://github.com/Elwinmage/ha-house-view-component) disegna la vostra abitazione in 3D sulla dashboard. La vista acquario vi prende posto, sulla vasca: una zona grande come l'acquario mostra la vista dal vivo, con i pesci in movimento, e un tocco la apre in una finestra. Nulla da impostare in questa scheda: la zona si aggiunge dall'editor di House View (_Zone toccabili_ → _Aggiungi un acquario_), che trova i vostri acquari da solo.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="Demo House View" width="300"/></a>

La guida completa (editor di scena, entità, servizi, catalogo) è nel [README di ReefTank](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/it/README.it.md).
