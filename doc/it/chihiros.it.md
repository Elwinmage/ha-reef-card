[← Torna alla pagina principale](README.it.md)

# Pompe dosatrici Chihiros

La scheda disegna le pompe dosatrici Chihiros (2 e 4 teste) come un Reefdoser EVO: la pompa, una bottiglia per testa con il suo livello e i giorni che dura, il cerchio del giorno (dosato oggi / dose giornaliera) e la coda delle dosi ancora da fare oggi.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Cosa serve

| Integrazione                                                                                                                                       | Ruolo                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Pilota la pompa in Bluetooth: programmi, dosi manuali, contatori, contenitori, calibrazione                                                                          |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Distingue le teste per la scheda e aggiunge ciò che la pompa non ha: l'integratore di una testa, il suo **dosaggio assistito** e le sue **attività di manutenzione** |

L'integrazione chihiros è usata così com'è, non le si chiede nulla: la testa a cui appartiene un'entità è scritta solo nel suo identificativo univoco, che una scheda non può leggere. ReefTank pubblica la mappa delle entità della pompa, testa per testa (sensore `doser_heads`, sul dispositivo della pompa). Senza ReefTank, la scheda lo segnala invece di disegnare la pompa, con un pulsante per installarlo da HACS e uno per aggiungere l'integrazione; se ReefTank è caricato ma non ha ancora mappato la pompa (versione vecchia, pompa trovata prima di un ricaricamento), un pulsante apre l'integrazione.

Appena pilota una pompa, ReefTank scarica i **test dell'acqua**, i **parametri** e gli **integratori** del [catalogo ReefTech](https://github.com/Elwinmage/reeftech-catalog) e li tiene aggiornati (un dispositivo _ReefTank dosing catalog_, con un'entità di aggiornamento per sezione, un interruttore di aggiornamento automatico e un pulsante _Aggiorna ora_): i test proposti dal dosaggio assistito, le loro tabelle di lettura, obiettivi e tolleranze dei parametri. Prima del primo download, o offline, si usa la copia fornita con ReefTank.

Funzionano entrambe le integrazioni chihiros, quella installata: quella di TheMicDiet (un servizio `set_dosing_schedule`; prima della 2.0.0, entità dell'editor del programma) e quella di SH1FT-W (un servizio `set_dosing_program`; solo le vecchie pompe a 4 canali `DYDOSE`). ReefTank legge e scrive ciascuna a modo suo e dà alla scheda la stessa mappa e lo stesso programma. L'integrazione di SH1FT-W non ha il programma 24 ore, accetta un solo periodo personalizzato e calibra con la sua azione `chihiros.calibrate_pump`.

La pompa è riconosciuta dal produttore e dal modello (`Chihiros` / `Dosing Pump`); plafoniere, agitatori e riscaldatori della stessa integrazione sono esclusi. La vista segue il numero di teste impostato nell'integrazione chihiros (Configura): 2 o 4 (8 è disegnato come 4 per ora).

## La vista

### 1. La pompa

- **⚙**: la calibrazione. _Calibra pompa_ apre una riparazione di Home Assistant (campanella, o Impostazioni > Sistema > Riparazioni) che segue la procedura guidata dell'app del produttore per una testa. L'attività di manutenzione di calibrazione della testa risulta poi fatta da sola.
- **🔧**: le attività di manutenzione della pompa (arancione quando una si avvicina, lampeggiante se in ritardo).

### 2. Una testa

- **Cerchio**: dosato oggi rispetto alla dose giornaliera. Tocco: configurazione della testa; pressione prolungata: programma acceso/spento.
- **Bicchiere**: una dose manuale del volume impostato nel suo dialogo.
- **Bottiglia**: l'integratore della testa, il suo livello e i giorni che dura. Tocco: l'integratore, scelto nel catalogo degli integratori come su una ReefDose (immagine, marca, formati); poi un pulsante per formato imposta la dimensione del contenitore dell'integrazione e segna la bottiglia piena. In seguito, il tocco apre il contenitore (dimensione, contenuto, riempito, giorni rimanenti, totale dosato, ultima calibrazione).

### 3. Configurazione della testa

- **Programma**: l'editor della ReefDose — singolo, 24 ore, timer, personalizzato, i giorni — con i tipi e il numero di dosi o periodi che l'integrazione della testa accetta. _Salva_ lo invia alla pompa tramite ReefTank (`reeftank.doser_schedule`), prima non le arriva nulla.
- **Programma impostato nell'app Chihiros**: la pompa non può restituirlo, quindi la scheda non lo conosce. Finché non è stata vista una giornata intera, il cerchio mostra il dosato senza obiettivo; poi ReefTank stima il programma dalle dosi contate dalla pompa (volume, orari con circa 5 minuti di precisione, solo i giorni in cui è stata vista una dose; una dose manuale dell'app vi è compresa), per il cerchio, la coda e l'editor. _Salva_ sostituisce il programma dell'app: controllare prima i giorni e i volumi, poi non modificarlo più nell'app.
- **Dosaggio assistito**: come su una ReefDose (vedi [dosaggio assistito](reefdose.it.md)): ReefTank propone una dose giornaliera dai vostri test, registrati nell'acquario su cui è posta la pompa (o l'unico acquario), letti con un test del catalogo o inseriti. Applicarla scrive la dose giornaliera (o riscala le dosi del timer) e salva il programma. I test sono quelli dell'acquario: basta correggerne o eliminarne uno lì.

  Dal test dell'acqua alla pompa: il KH per titolazione, lo iodio con una scala di colori, poi con [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), che legge la provetta al posto dell'occhio e invia il valore (valori di esempio):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosaggio assistito su una ReefDose, una Reefdoser EVO e una pompa Chihiros"/>

### 4. Coda

Le dosi ancora da fare oggi, dai programmi singolo, 24 ore e timer delle teste il cui programma è attivo (un programma personalizzato lo ripartisce la pompa stessa: non è elencato).

## Attività di manutenzione (ReefTank)

| Attività                 | Predefinito | Intervallo                                                |
| ------------------------ | ----------- | --------------------------------------------------------- |
| Calibrazione della testa | 4 settimane | da 1 a 26 settimane — fatta da sola dopo una calibrazione |
| Sostituzione del tubo    | 6 mesi      | da 1 a 24 mesi                                            |

## Chiavi di traduzione

La scheda e ReefTank trovano le entità dell'integrazione chihiros dalle loro chiavi di traduzione. `scripts/check_third_party.py` le verifica sul suo repository a ogni commit e ogni settimana (workflow _Third-party translations_, che apre una pull request quando una chiave è stata rinominata a monte).
