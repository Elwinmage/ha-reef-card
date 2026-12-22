[← Torna alla pagina principale](README.it.md)

# Aqua Medic

Aqua Medic con ha-reef-card in azione:

[![Guarda il video](https://img.youtube.com/vi/9Gh4YE6Ck9g/0.jpg)](https://www.youtube.com/watch?v=9Gh4YE6Ck9g)

Viste per le pompe di [ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component):

| Dispositivo                                | Vista della card          |
| ------------------------------------------ | ------------------------- |
| EcoDrift / SmartDrift (pompa di movimento) | `aquamedic-smartdrift`    |
| DC Runner (pompa di risalita)              | `aquamedic-dcrunner`      |
| DC Runner (pompa dello schiumatoio)        | `aquamedic-dcskimmer`     |
| Reefdoser EVO 1 (pompa dosatrice)          | `aquamedic-reefdoserevo1` |
| Reefdoser EVO 3 (pompa dosatrice)          | `aquamedic-reefdoserevo3` |
| Reefdoser EVO 5 (pompa dosatrice)          | `aquamedic-reefdoserevo5` |

<p align="center">
<img src="../img/aquamedic/smartdrift.png" width="30%"/>
<img src="../img/aquamedic/dcrunner.png" width="30%"/>
<img src="../img/aquamedic/dcskimmer.png" width="30%"/>
</p>

La pompa di risalita e la pompa dello schiumatoio sono lo stesso hardware:
la card mostra un selettore di ruolo finché la selezione **Ruolo della
pompa** dell'integrazione non è impostata, poi passa da sola alla vista
corrispondente.

<img src="../img/aquamedic/role_picker.png"/>

## Cosa mostra la vista

La card è divisa in 4 zone:

1. Fascia superiore
2. Guasti
3. Velocità
4. Programma a fasce

<img src="../img/aquamedic/aquamedic_zones.png"/>

## Fascia superiore

<img src="../img/aquamedic/zone_1.png"/>

Accensione, pausa alimentazione, timer e controllo
0-10V, ciascuno commutabile con un clic; l'ingranaggio apre le
impostazioni (tutte le entità della pompa, il suo ruolo e i suoi sensori
di guasto). Una SmartDrift aggiunge l'interruttore impulso / marea e la
sua modalità onda (clic: maggiori informazioni).

## Guasti

<img src="../img/aquamedic/zone_2.png"/>

Una riga lampeggiante nomina i guasti segnalati dalla pompa
(funzionamento a secco, rotore bloccato, sovratemperatura…). Non viene
disegnato nulla finché la pompa è sana.

## Velocità

<img src="../img/aquamedic/zone_3.png"/>

Un anello sull'immagine e un cursore sotto (velocità del
motore su una DC Runner, portata su una SmartDrift, che riceve anche un
cursore per la frequenza delle onde). Su una SmartDrift l'anello è
adattato alla calotta frontale della pompa, con il valore al centro.
Entrambi scompaiono quando la pompa è comandata dal suo ingresso 0-10V,
perché l'integrazione blocca allora la velocità. Al rilascio il cursore
mantiene il nuovo valore finché la pompa non lo conferma.

## Programma a fasce

<img src="../img/aquamedic/zone_4.png"/>

La giornata dalle 00:00 alle 24:00, un blocco per
fascia — la sua altezza è la velocità programmata, una pausa alimentazione
è tratteggiata su tutta l'altezza, uno stop è una barra sottile sulla
linea di base. Un cursore rosso segna l'ora corrente. Il grafico è
attenuato quando il timer è spento, perché la pompa ignora allora il
programma.

## Animazioni

L'immagine mostra cosa sta facendo la pompa:

- **SmartDrift / EcoDrift**: quattro getti ondulati si aprono a ventaglio
  dalla parte anteriore della pompa. Si gonfiano al ritmo della frequenza
  delle onde, e restano stabili in modalità a portata costante.
- **DC Runner**: l'acqua viene aspirata dall'ingresso e spinta verso l'alto
  dall'uscita.
- **DC Skimmer**: l'immagine con la schiuma mentre la pompa gira, quella a
  riposo quando è spenta o trattenuta dalla pausa alimentazione; delle bande
  salgono nella camera di reazione, più veloci con la velocità del motore, e
  delle bolle scoppiano nel bicchiere di raccolta. Non esiste uno stato
  «bicchiere pieno»: il firmware Aqua Medic non lo rileva.

L'acqua si muove più velocemente al crescere della velocità. Non viene
disegnato nulla quando la pompa è spenta, trattenuta dalla pausa
alimentazione, o allo 0 %.

## Modificare il programma

<img src="../img/aquamedic/schedule_editor.png"/>

Fai clic sul grafico (o tieni premuta l'icona del timer) per aprire
l'editor: una riga per fascia con inizio, fine, modalità e valore (velocità
in %, o minuti per una pausa alimentazione), più frequenza e marea su una
SmartDrift. Le fasce si possono aggiungere e rimuovere. **Salva**
riscrive l'intero programma della pompa tramite il servizio
`aquamedic.set_schedule`; **Annulla** non cambia nulla.

L'editor applica ciò che la pompa accetta: le fasce non possono sovrapporsi
né attraversare la mezzanotte (scrivi una finestra notturna come due fasce),
una fascia di una DC Runner gira al 30 % o più, una pausa alimentazione dura
da 1 a 60 minuti, e una pompa contiene 48 fasce.

> [!NOTE]
> Il programma richiede ha-aquamedic-component con il sensore `schedule`.
> Con una versione precedente il grafico semplicemente non viene disegnato.

> [!NOTE]
> Una DC Runner con il vecchio firmware (velocità chiamata `flow`, nessun
> timer) usa le stesse viste: gli elementi che le mancano sono nascosti.

## Reefdoser EVO 1 / EVO 3 / EVO 5

I Reefdoser EVO con ha-reef-card in azione:

[![Guarda il video](https://img.youtube.com/vi/NVk8CmkF0Xc/0.jpg)](https://www.youtube.com/watch?v=NVk8CmkF0Xc)

<p align="center">
<img src="../img/aquamedic/reefdoser_evo5.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo3.png" width="32%"/>
<img src="../img/aquamedic/reefdoser_evo1.png" width="32%"/>
</p>

Le pompe dosatrici sono disegnate come una [ReefDose](reefdose.it.md): un
flacone per testa, collegato da un tubo del colore della testa ai suoi
raccordi, e a destra le dosi ancora da dare oggi.

> [!IMPORTANT]
> La pompa non sa cosa dosa e non conta alcuna dose. Integratore, flacone e
> scorte di ogni testa sono tenuti da ha-aquamedic-component (versione con il
> catalogo degli integratori): ogni minuto toglie da ogni flacone quanto
> previsto dalla tabella delle dosi. Gli integratori vengono dallo stesso
> catalogo della ReefDose, quindi i flaconi appaiono senza l'integrazione
> redsea.

- **Cerchio su ogni rotore**: volume dosato oggi sul volume del giorno, e
  dosi date sulle dosi del giorno (previsto, non misurato). Grigio quando il
  programma del canale o la pompa è spento. Clic: configurazione della testa;
  pressione lunga: programma del canale acceso/spento.
- **Mano accanto al cerchio**: dosaggio manuale del canale. Clic: una
  finestra con l'interruttore; pressione lunga: commutazione diretta.
  Lampeggia finché la pompa gira; spegnerlo a fine operazione.
- **Flacone**: clic sul flacone vuoto per scegliere l'integratore nel catalogo
  e poi la dimensione; clic su un flacone per impostarne il livello o togliere
  l'integratore. La barra lungo il flacone è il livello, con i giorni
  rimanenti; il flacone avvisa quando scendono sotto l'**Avviso scorte** della
  pompa (ingranaggio).
- **Coda**: le dosi del giorno ancora da dare, nei colori delle teste.

<img src="../img/aquamedic/reefdoser_head_configuration.png" width="60%"/>

La configurazione della testa raccoglie l'interruttore del programma e
l'intervallo del canale (giorni saltati tra due giorni di dosaggio), il
dosaggio manuale, la calibrazione (l'EVO si calibra un canale alla volta:
canale, quantità, interruttore di calibrazione, tempo misurato) e la **tabella
delle dosi**: fino a 24 dosi, ognuna con un'ora e un numero intero di mL.
**Salva** riscrive la tabella del canale con `aquamedic.set_doser_schedule`.

> [!NOTE]
> Con un intervallo, la pompa dosa un giorno su intervallo + 1, nei giorni che
> sceglie: il volume tolto dal flacone è ripartito su tutti i giorni.

### Dosaggio assistito

Come una testa ReefDose, un canale può proporre la sua dose giornaliera a
partire dai risultati dei vostri test ([ha-aquamedic-component](https://github.com/Elwinmage/ha-aquamedic-component)):
scegliete **Dosaggio assistito** nella regolazione della dose della
configurazione della testa, poi aprite **Dosaggio assistito**. La finestra,
le impostazioni e lo storico dei test sono quelli della
[ReefDose](reefdose.it.md#regolazione-del-dosaggio). Un test registrato nell'acquario
ReefTank della pompa arriva subito al canale. Una dose applicata riscala la
tabella delle dosi agli stessi orari, in mL interi.

Dal test dell'acqua alla pompa: il KH per titolazione, lo iodio con una scala di colori, poi con [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), che legge la provetta al posto dell'occhio e invia il valore (valori di esempio):

<img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosaggio assistito su una ReefDose, una Reefdoser EVO e una pompa Chihiros"/>

## Disposizione

Ogni vista ha il proprio riquadro e il proprio posizionamento, nelle
costanti `PICTURE` e `LAYOUT` del suo mapping (`dcrunner.mapping.ts`,
`dcskimmer.mapping.ts`, `smartdrift.mapping.ts`): dove si trova l'immagine,
il centro di ogni icona, il centro e la dimensione dell'anello di velocità.
I punti disegnati sull'immagine sono dati in percentuali dell'immagine, così
spostandola o ridimensionandola si spostano con essa. Come ogni elemento,
possono anche essere sovrascritti dalla configurazione della card.

---

[← Torna alla pagina principale](README.it.md)
