[← Retour à la page principale](README.fr.md)

# Moniteurs Seneye

La carte dessine les moniteurs Seneye Reef, Home et Pond tels qu'ils sont, avec les icônes de leur face rendues vivantes : chacune prend la couleur de sa mesure, et une petite flèche à côté donne la tendance mesurée par Seneye (hausse ↗, baisse ↘, stable ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Ce qu'il faut

| Intégration                                                                 | Rôle                                                                                                                                               |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Lit les moniteurs depuis le cloud Seneye (un appareil par bac) : mesures, cartouche, connexion, maintenance                                        |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Facultatif : range le NH3, le NH4 et l'O2 du moniteur dans les paramètres d'eau de l'aquarium où il est placé, à côté de vos tests (voir plus bas) |

L'intégration seneye est utilisée telle quelle. Elle ne donne pas de clé de traduction à ses entités : la carte les trouve par les noms que l'intégration leur donne (`sensor.<bac>_ammonia_nh3`...), puis, pour une entité renommée, par ce qu'elle dit d'elle-même (classe d'appareil, nom). `scripts/check_third_party.py` vérifie ces noms auprès de l'intégration à chaque commit et chaque semaine.

Le moniteur est reconnu par son domaine (`seneye`) ; son modèle (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) nomme la vue.

## La vue

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Alimentation et cloud

- **⏻** : vert tant que le moniteur est connecté, rouge quand Seneye le signale déconnecté.
- **Wi-Fi** : vert tant que les mesures sont fraîches, orange (avec un « ! ») quand la dernière a plus de deux heures, rouge et barré une fois déconnecté.

### 2. Température, NH3 et pH

Chaque cadran prend la couleur de sa mesure :

| Couleur | Signification                                                                              |
| ------- | ------------------------------------------------------------------------------------------ |
| Vert    | Dans la plage de référence du paramètre                                                    |
| Orange  | Hors de la plage, encore dans la zone acceptable                                           |
| Rouge   | Au-delà de la zone acceptable (le cadran clignote)                                         |
| Gris    | Pas de valeur : pas de cartouche, cartouche expirée ou mauvaise, hors de l'eau, hors ligne |

Les plages sont celles des paramètres d'eau du [catalogue ReefTech](https://github.com/Elwinmage/reeftech-catalog), les mêmes que la [carte des paramètres](alarms-parameters.fr.md) : un NH3 au-dessus de 0,02 ppm est hors plage dans toute eau. Les plages de température et de pH sont celles d'un récifal : un Seneye Home ou Pond lit pour ces deux-là l'alerte que Seneye envoie lui-même avec chaque mesure (rouge quand il en lève une). Vos propres plages peuvent être données dans les options (voir plus bas).

La flèche à côté d'un cadran est la tendance que Seneye calcule sur ses dernières mesures. Un appui sur un cadran ouvre son historique.

### 3. Cartouche

L'anneau se vide à mesure que la cartouche vieillit (anneau plein : 30 jours) : orange ses 7 derniers jours, rouge et clignotant une fois expirée, ou quand le moniteur lit une mauvaise cartouche.

### 4. Hors de l'eau, maintenance

- **Hors de l'eau** : le moniteur bleuit et une goutte barrée clignote sur sa face.
- **Maintenance** (alertes suspendues sur seneye.me) : les cadrans s'estompent, avec une clé.

### 5. À côté du moniteur

Les mesures qui n'ont pas de place sur la face, quand le modèle les a (Reef) : NH4 et O2 (avec la pastille de leur plage), PAR, lux, température de couleur et lumière, chacune avec sa tendance ; et les jours restants de la cartouche. L'état du moniteur s'affiche en pastilles à côté de son nom (déconnecté, mesures périmées, hors de l'eau, cartouche mauvaise ou expirée, maintenance).

**Spectre lumineux** : les parts de rouge, vert et bleu, intitulées PAR ou Lux selon le widget de seneye.me dont elles viennent (un Home ou un Pond n'a que le Lux). Ces trois pourcentages sont tout ce que donne Seneye : aucune longueur d'onde n'est mesurée. Ils ne sont pas dans son API officielle : l'intégration les lit sur le site seneye.me, au plus toutes les 30 minutes (son option _Light spectrum_), et ils disparaissent de la carte quand elle n'a pas de valeur récente.

Avec `spectrum_style: curve`, le spectre _brut_ : une courbe passant par les trois valeurs. **Ce sont les données brutes du capteur 3 couleurs, tout ce qui peut être lu sur seneye.me** : la correction que Seneye applique à ses propres graphes n'y est pas, la courbe diffère donc de celle de seneye.me. Seuls les trois points sont des données ; la forme entre eux et leurs longueurs d'onde (465, 545 et 620 nm) sont une convention du dessin. S'il manque une couleur, les barres sont affichées à la place.

## Options

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Option           | Valeurs                                          | Effet                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `display_style`  | `rings` (par défaut), `gauges`                   | `rings` : l'icône dans un anneau de sa couleur, la valeur à sa gauche. `gauges` : chaque cadran est une jauge de la plage, la valeur au centre et une aiguille où elle se trouve                                                                 |
| `side_style`     | `list` (par défaut), `gauges`                    | Aspect des mesures à côté du moniteur                                                                                                                                                                                                            |
| `readings`       | liste de mesures                                 | Les mesures à afficher, dans l'ordre : les quatre premières que possède le moniteur sont sur lui, les autres à côté ; celles qui manquent sont masquées. Parmi `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | oui (par défaut), `false`                        | Les icônes et symboles (thermomètre, NH3, pH, cartouche...), sur le moniteur et à côté. Sans eux, l'anneau contient la valeur                                                                                                                    |
| `show_units`     | oui (par défaut), `false`                        | Les unités (°C, ppm, pH...), sur le moniteur et à côté                                                                                                                                                                                           |
| `show_spectrum`  | oui (par défaut), `false`                        | Les parts de rouge, vert et bleu de la lumière à côté de l'appareil, quand l'intégration les a                                                                                                                                                   |
| `spectrum_style` | `bars` (barres, par défaut), `curve` (courbe)    | Aspect du spectre lumineux                                                                                                                                                                                                                       |
| `water`          | automatique (par défaut), `marine`, `freshwater` | Eau pour laquelle les plages par défaut sont prises. Automatique : l'eau de l'aquarium ReefTank où le moniteur est placé, sinon récifal pour un Seneye Reef ; un Home ou un Pond dans une eau inconnue lit l'alerte de Seneye                    |
| `ranges`         | `{mesure: [min, bas, haut, max]}`                | Vos propres plages, pour `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max : zone acceptable, bas/haut : plage de référence)                                                                                                        |

`par` et `lux` n'ont pas de bornes usuelles : sans `ranges`, leur jauge est un simple arc neutre. Donnez-leur 0 comme minimum, sinon elles sont rouges chaque nuit.

L'aspect se choisit dans l'éditeur de la carte (_Cadrans_). En YAML :

```yaml
conf:
  Seneye Home:
    devices:
      <id de l'appareil>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Paramètres d'eau (ReefTank)

Placez le moniteur sur une vue de votre aquarium (éditeur d'aquarium) : ReefTank relie alors son NH3, son NH4 et son O2 aux paramètres d'eau de cet aquarium. Chaque paramètre affiche le plus récent entre votre dernier test et la mesure du moniteur : la carte des paramètres, les alarmes et l'historique suivent le Seneye sans test à saisir. Son pH peut être donné à la surveillance de l'aquarium comme sonde pH.

## Simulateur

Le [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) sert un compte Seneye avec un moniteur Reef et un Home, et sait jouer un pic d'ammoniac, une cartouche expirée, une déconnexion ou un moniteur hors de l'eau.
