[← Retour à la page principale](README.fr.md)

# Pompes doseuses Chihiros

La carte dessine les pompes doseuses Chihiros (2 et 4 têtes) comme une Reefdoser EVO : la pompe, un flacon par tête avec son niveau et les jours qu'il tient, le cercle du jour (dosé aujourd'hui / dose du jour) et la file des doses encore à venir aujourd'hui.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Ce qu'il faut

| Intégration                                                                                                                                        | Rôle                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Pilote la pompe en Bluetooth : programmes, doses manuelles, compteurs, récipients, étalonnage                                                           |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Distingue les têtes pour la carte et ajoute ce que la pompe n'a pas : le supplément d'une tête, son **dosage assisté** et ses **tâches de maintenance** |

L'intégration chihiros est utilisée telle quelle, rien ne lui est demandé : la tête d'une entité n'est écrite que dans son identifiant unique, qu'une carte ne peut pas lire. ReefTank publie la carte des entités de la pompe, tête par tête (capteur `doser_heads`, sur l'appareil de la pompe). Sans ReefTank, la carte le dit au lieu de dessiner la pompe, avec un bouton pour l'installer depuis HACS et un autre pour ajouter l'intégration ; si ReefTank est chargé mais n'a pas encore cartographié la pompe (ancienne version, pompe trouvée avant un rechargement), un bouton ouvre l'intégration.

Dès qu'il pilote une pompe, ReefTank télécharge les **tests d'eau**, les **paramètres** et les **suppléments** du [catalogue ReefTech](https://github.com/Elwinmage/reeftech-catalog) et les tient à jour (un appareil _ReefTank dosing catalog_, avec une entité de mise à jour par section, un interrupteur de mise à jour automatique et un bouton _Mettre à jour maintenant_) : les tests proposés par le dosage assisté, leurs tables de lecture, les cibles et tolérances des paramètres. Avant le premier téléchargement, ou hors ligne, l'instantané livré avec ReefTank sert.

Les deux intégrations chihiros fonctionnent, celle qui est installée : celle de TheMicDiet (un service `set_dosing_schedule` ; avant la 2.0.0, des entités d'édition du programme) et celle de SH1FT-W (un service `set_dosing_program` ; seulement les anciennes pompes 4 canaux `DYDOSE`). ReefTank lit et écrit chacune à sa façon et donne à la carte la même carte des têtes et le même programme. L'intégration de SH1FT-W n'a pas de programme 24 heures, accepte une seule période personnalisée, et étalonne avec son action `chihiros.calibrate_pump`.

La pompe est reconnue par son fabricant et son modèle (`Chihiros` / `Dosing Pump`) ; les rampes, agitateurs et chauffages de la même intégration sont écartés. La vue suit le nombre de têtes réglé dans l'intégration chihiros (Configurer) : 2 ou 4 (8 est dessiné comme 4 pour l'instant).

## La vue

### 1. La pompe

- **⚙** : l'étalonnage. _Étalonner la pompe_ ouvre une réparation Home Assistant (cloche, ou Paramètres > Système > Réparations) qui déroule l'assistant de l'appli pour une tête. La tâche de maintenance « étalonnage » de la tête est ensuite marquée faite d'elle-même.
- **🔧** : les tâches de maintenance de la pompe (orange à l'approche, clignotante en retard).

### 2. Une tête

- **Cercle** : dosé aujourd'hui sur la dose du jour. Appui : configuration de la tête ; appui long : programme marche/arrêt.
- **Gobelet** : une dose manuelle du volume réglé dans sa boîte de dialogue.
- **Flacon** : le supplément de la tête, son niveau et les jours qu'il tient. Appui : le supplément, choisi dans le catalogue des suppléments comme sur une ReefDose (image, marque, contenances) ; ensuite un bouton par contenance règle la taille du récipient de l'intégration et marque le flacon plein. Par la suite, l'appui ouvre le récipient (taille, contenu, rempli, jours restants, total dosé, dernier étalonnage).

### 3. Configuration de la tête

- **Programme** : l'éditeur de la ReefDose — unique, 24 heures, minuterie, personnalisé, les jours — avec les types et le nombre de doses ou de périodes que l'intégration de la tête accepte. _Enregistrer_ l'envoie à la pompe par ReefTank (`reeftank.doser_schedule`), rien n'y part avant.
- **Programme réglé dans l'application Chihiros** : la pompe ne peut pas le restituer, la carte ne le connaît donc pas. Tant qu'une journée entière n'a pas été vue, le cercle montre ce qui est dosé, sans objectif ; ensuite ReefTank estime le programme d'après les doses que la pompe compte (volume, heures à 5 minutes près environ, seulement les jours où une dose a été vue ; une dose manuelle de l'application y est comptée), pour le cercle, la file d'attente et l'éditeur. _Enregistrer_ remplace le programme de l'application : vérifiez d'abord les jours et les volumes, puis ne le modifiez plus dans l'application.
- **Dosage assisté** : comme sur une ReefDose (voir [dosage assisté](reefdose.fr.md)) : ReefTank propose une dose du jour à partir de vos tests, enregistrés dans l'aquarium où la pompe est placée (ou le seul aquarium), lus avec un test du catalogue ou saisis. L'appliquer écrit la dose du jour (ou remet à l'échelle les doses de la minuterie) et enregistre le programme. Les tests sont ceux de l'aquarium : en corriger ou en supprimer un là-bas suffit.

  Du test d'eau à la pompe : le KH par titrage, l'iode avec une carte de couleurs, puis avec [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), qui lit la fiole à la place de l'œil et envoie la valeur (valeurs d'exemple) :

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosage assisté sur une ReefDose, une Reefdoser EVO et une pompe Chihiros"/>

### 4. File d'attente

Les doses encore à venir aujourd'hui, d'après les programmes unique, 24 heures et minuterie des têtes dont le programme tourne (la pompe répartit elle-même un programme personnalisé : il n'est pas listé).

## Tâches de maintenance (ReefTank)

| Tâche                 | Par défaut | Plage                                                   |
| --------------------- | ---------- | ------------------------------------------------------- |
| Étalonnage de la tête | 4 semaines | 1 à 26 semaines — faite d'elle-même après un étalonnage |
| Remplacement du tuyau | 6 mois     | 1 à 24 mois                                             |

## Clés de traduction

La carte et ReefTank trouvent les entités de l'intégration chihiros par leurs clés de traduction. `scripts/check_third_party.py` les vérifie sur son dépôt à chaque commit et chaque semaine (workflow _Third-party translations_, qui ouvre une pull request quand une clé a été renommée en amont).
