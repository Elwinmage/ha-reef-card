[← Torna alla pagina principale](README.it.md)

# Monitor Seneye

La card disegna i monitor Seneye Reef, Home e Pond così come sono, con le icone del frontale che prendono vita: ognuna assume il colore della sua misura, e una piccola freccia accanto indica la tendenza misurata da Seneye (in salita ↗, in discesa ↘, stabile ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Cosa serve

| Integrazione                                                                | Ruolo                                                                                                                                           |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Legge i monitor dal cloud Seneye (un dispositivo per vasca): misure, cartuccia, connessione, manutenzione                                       |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Facoltativo: registra NH3, NH4 e O2 del monitor come parametri dell'acqua dell'acquario in cui è posizionato, accanto ai tuoi test (vedi sotto) |

L'integrazione seneye è usata così com'è. Non dà chiavi di traduzione alle sue entità: la card le trova dai nomi che l'integrazione assegna loro (`sensor.<vasca>_ammonia_nh3`...) e, per un'entità rinominata, da ciò che dice di sé (classe di dispositivo, nome). `scripts/check_third_party.py` verifica questi nomi sull'integrazione a ogni commit e ogni settimana.

Il monitor è riconosciuto dal suo dominio (`seneye`); il suo modello (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) dà il nome alla vista.

## La vista

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Alimentazione e cloud

- **⏻**: verde finché il monitor è connesso, rosso quando Seneye lo segnala disconnesso.
- **Wi-Fi**: verde finché le misure sono recenti, arancione (con un «!») quando l'ultima ha più di due ore, rosso e barrato quando disconnesso.

### 2. Temperatura, NH3 e pH

Ogni quadrante assume il colore della sua misura:

| Colore    | Significato                                                                             |
| --------- | --------------------------------------------------------------------------------------- |
| Verde     | Nell'intervallo di riferimento del parametro                                            |
| Arancione | Fuori intervallo, ancora nella zona accettabile                                         |
| Rosso     | Oltre la zona accettabile (il quadrante lampeggia)                                      |
| Grigio    | Nessun valore: nessuna cartuccia, cartuccia scaduta o errata, fuori dall'acqua, offline |

Gli intervalli sono quelli dei parametri dell'acqua del [catalogo ReefTech](https://github.com/Elwinmage/reeftech-catalog), gli stessi della [card dei parametri](alarms-parameters.it.md): un NH3 sopra 0,02 ppm è fuori intervallo in qualsiasi acqua. Gli intervalli di temperatura e pH sono da reef, quindi un Seneye Home o Pond usa per questi due l'allarme che Seneye stesso invia con ogni misura (rosso quando ne segnala uno). I tuoi intervalli possono essere impostati nelle opzioni (vedi sotto).

La freccia accanto a un quadrante è la tendenza che Seneye calcola sulle ultime misure. Un tocco su un quadrante ne apre lo storico.

### 3. Cartuccia

L'anello si svuota man mano che la cartuccia invecchia (anello pieno: 30 giorni): arancione negli ultimi 7 giorni, rosso e lampeggiante una volta scaduta, o quando il monitor legge una cartuccia errata.

### 4. Fuori dall'acqua, manutenzione

- **Fuori dall'acqua**: il monitor diventa blu e una goccia barrata lampeggia sul frontale.
- **Manutenzione** (allarmi sospesi su seneye.me): i quadranti si attenuano, con una chiave inglese.

### 5. Accanto al monitor

Le misure che non hanno posto sul frontale, quando il modello le ha (Reef): NH4 e O2 (con il punto del loro intervallo), PAR, lux, temperatura colore e luce, ognuna con la sua tendenza; e i giorni rimanenti della cartuccia. Lo stato del monitor appare come etichette accanto al nome (disconnesso, letture non aggiornate, fuori dall'acqua, cartuccia errata o scaduta, manutenzione).

**Spettro luminoso**: le quote di rosso, verde e blu, intitolate PAR o Lux secondo il widget di seneye.me da cui provengono (un Home o un Pond ha solo Lux). Queste tre percentuali sono tutto ciò che Seneye fornisce: nessuna lunghezza d'onda è misurata. Non sono nella sua API ufficiale: l'integrazione le legge dal sito seneye.me, al massimo ogni 30 minuti (la sua opzione _Light spectrum_), e spariscono dalla scheda quando non c'è un valore recente.

Con `spectrum_style: curve`, lo spettro _grezzo_: una curva che passa per i tre valori. **Sono i dati grezzi del sensore a 3 colori, tutto ciò che si può leggere da seneye.me**: la correzione che Seneye applica ai propri grafici non c'è, quindi la curva differisce da quella di seneye.me. Solo i tre punti sono dati; la forma tra di essi e le loro lunghezze d'onda (465, 545 e 620 nm) sono una convenzione del disegno. Se manca un colore, al suo posto sono mostrate le barre.

## Opzioni

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Opzione          | Valori                                           | Effetto                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (predefinito), `gauges`                  | `rings`: l'icona in un anello del suo colore, con il valore alla sua sinistra. `gauges`: ogni quadrante è un indicatore dell'intervallo, con il valore al centro e un ago dove si trova                                          |
| `side_style`     | `list` (predefinito), `gauges`                   | Aspetto delle misure accanto al monitor                                                                                                                                                                                          |
| `readings`       | elenco di misure                                 | Le misure da mostrare, in ordine: le prime quattro che il monitor possiede sono su di esso, le altre accanto; quelle omesse sono nascoste. Tra `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | sì (predefinito), `false`                        | Le icone e i simboli (termometro, NH3, pH, cartuccia...), sul monitor e accanto. Senza di essi, l'anello contiene il valore                                                                                                      |
| `show_units`     | sì (predefinito), `false`                        | Le unità (°C, ppm, pH...), sul monitor e accanto                                                                                                                                                                                 |
| `show_spectrum`  | sì (predefinito), `false`                        | Le quote di rosso, verde e blu della luce accanto al monitor, quando l'integrazione le ha                                                                                                                                        |
| `spectrum_style` | `bars` (barre, predefinito), `curve` (curva)     | Aspetto dello spettro luminoso                                                                                                                                                                                                   |
| `water`          | automatico (predefinito), `marine`, `freshwater` | Acqua per cui valgono gli intervalli predefiniti. Automatico: quella dell'acquario ReefTank in cui è posto il monitor, altrimenti marino per un Seneye Reef; un Home o Pond in un'acqua sconosciuta usa l'allarme di Seneye      |
| `ranges`         | `{misura: [min, basso, alto, max]}`              | I tuoi intervalli, per `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: zona accettabile, basso/alto: intervallo di riferimento)                                                                                  |

`par` e `lux` non hanno limiti usuali: senza `ranges`, il loro indicatore è un semplice arco neutro. Date loro 0 come minimo, altrimenti sono rossi ogni notte.

L'aspetto si sceglie nell'editor della card (_Quadranti_). In YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <id del dispositivo>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Parametri dell'acqua (ReefTank)

Posiziona il monitor su una vista del tuo acquario (editor dell'acquario): ReefTank collega allora NH3, NH4 e O2 ai parametri dell'acqua di quell'acquario. Ogni parametro mostra il più recente tra il tuo ultimo test e la misura del monitor, così la card dei parametri, gli allarmi e lo storico seguono il Seneye senza inserire test. Il suo pH può essere dato al monitoraggio dell'acquario come sonda pH.

## Simulatore

Il [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) fornisce un account Seneye con un monitor Reef e uno Home, e può riprodurre un picco di ammoniaca, una cartuccia scaduta, una disconnessione o un monitor fuori dall'acqua.
