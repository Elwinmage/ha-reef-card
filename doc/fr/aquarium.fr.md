[← Retour à la page principale](README.fr.md)

# Vue aquarium

La vue aquarium en action :

[![Regarder la vidéo](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Une seconde carte, `custom:reef-aquarium-card`, montre une photo de votre bac avec ses appareils et ses entités, l'eau éclairée par vos lampes et, si vous le souhaitez, des poissons et des coraux vivants. Elle a besoin de l'[intégration ReefTank](https://github.com/Elwinmage/ha-reeftank-component), qui stocke les aquariums et leurs images.

## La vue

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Pas de zones fixes comme sur les vues des appareils : vous placez vos appareils et vos entités où vous voulez sur votre image.

- **Image** : la photo de la vue, ou l'eau dessinée, teintée par vos lampes à partir du niveau `light`.
- **Appareils et entités** : un appui sur un appareil ouvre sa vue dans cette carte ; sur une entité, son action habituelle. Un appareil peut aussi être détouré sur l'image (rectangle, lasso ou polygone) plutôt qu'affiché en vignette.
- **Zones cliquables** : un appui sur une zone cliquable ouvre une autre vue de l'aquarium (la décante dans le meuble, par exemple) ; le bouton ← revient à la précédente.

## Premiers pas

1. Ajoutez une **Reef Aquarium Card** à un tableau de bord (`custom:reef-aquarium-card`).
2. Dans son éditeur, créez un aquarium (**Nouvel aquarium**), puis **Éditer la scène**.
3. **Vues** : envoyez une photo de votre bac, détourez l'eau, tracez la ligne de sable et les roches.
4. **Appareils** et **Lumière et brassage** : posez vos appareils et entités sur l'image, placez vos lampes.
5. **Population** : ajoutez vos poissons, invertébrés, coraux et plantes, puis enregistrez.

De la photo au bac vivant, en deux minutes environ chacune : détourer l'eau et les roches, ajouter la population et les appareils, suivre les lampes, puis le bac dans House View. Un bac d'eau douce :

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Un bac d'eau douce créé à partir d'une photo"/>

… et un récifal de 2000 L :

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Un récifal de 2000 L créé à partir d'une photo"/>

La configuration de la carte ne contient que l'identifiant de l'aquarium ; tout le reste est stocké par l'intégration :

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

Avec un compte cloud ReefBeat, l'aquarium du cloud préremplit les dimensions, les lampes et les raccourcis de nourrissage, et filtre les appareils Red Sea.

## L'éditeur de scène

Une fenêtre plein écran, ouverte depuis l'éditeur de la carte, en sept onglets :

### Aquarium

<img src="../img/aquarium/editor_aquarium.png"/>

Nom, dimensions, l'aquarium du cloud correspondant, lumière sous laquelle les photos ont été prises, niveau de rendu, obscurité de l'eau la nuit.

- **Volume d'eau net (L)** : Bac et décantation, sans pierres ni sable. Utilisé par la régulation du dosage de la ReefDose. → [Régulation du dosage](reefdose.fr.md#régulation-du-dosage)

### Vues

<img src="../img/aquarium/editor_views.png"/>

Les images ; pour chaque eau : contour, ligne de sable (avant et arrière), roches et leur profondeur, zones cliquables, fond dessiné et ses textures.

- **Sable et roches** : tracez la ligne de sable contre la vitre avant (et contre la paroi du fond quand l'image montre le dessus du sable) et détourez les roches avec leur profondeur : les poissons restent au-dessus du sable, nagent derrière les roches, et les espèces de fond rampent dessus.
- **Décor dessiné** : quand la photo de l'eau n'est pas exploitable, l'eau peut être dessinée (eau, sable, textures de roche du catalogue), le reste de l'image étant conservé.

### Appareils

<img src="../img/aquarium/editor_devices.png"/>

Vos appareils et entités par étage et par pièce, glissés sur l'image.

Cochez **Masquer le libellé** pour n'afficher que la valeur, et choisissez sa **Couleur du texte** : le libellé reste dans l'éditeur.

### Lumière et brassage

<img src="../img/aquarium/editor_lights.png"/>

Les lampes qui éclairent chaque eau et leur position ; les pompes qui font bouger l'eau.

- **Aperçu de la lumière** : cochez-le pour essayer une température de couleur (9 000 à 23 000 K, la plage de la ReefLED) et une intensité sur l'image. Rien n'est envoyé aux lampes.

### Population

<img src="../img/aquarium/editor_livestock.png"/>

Poissons, invertébrés, coraux et plantes. Chaque groupe se déplie seul — un seul à la fois, les listes sont longues — et à l'intérieur une espèce n'affiche que son image et son nom jusqu'à ce que vous cliquiez dessus pour l'éditer.

- **Invertébrés** : crevettes, crabes, bernard-l'hermite, escargots, oursins, étoiles de mer... Chaque espèce porte le support où elle vit, indiqué à côté de son nom : le sable, la vitre, le décor, ou fixée une fois pour toutes. Une crevette ou un escargot se déplace seul ; une espèce **fixée** (bénitier, spirographe) est dessinée là où vous posez son emplacement, et ondule avec le courant quand le catalogue dit sa souplesse. Une crevette pistolet creuse : de temps en temps elle travaille à l'entrée de son terrier et en pousse un panache de sable.
- **Comportement** : bancs, nageurs de pleine eau, espèces de fond, poissons vivant autour d'un refuge, gobies sortant de leur terrier ; la nuit, les poissons se cachent ou se reposent, sous un voile qui garde le bac lisible.
- **Espèces** : poissons, invertébrés, coraux et plantes viennent du [catalogue ReefTank](https://github.com/Elwinmage/reeftank-catalog), téléchargé et tenu à jour par l'intégration. L'éditeur les liste avec une vignette ; un nom absent du catalogue nage comme un poisson générique.

### Nourrissage

<img src="../img/aquarium/editor_feeding.png"/>

Les entités qui enregistrent un nourrissage, et où tombe la nourriture.

- **Points de nourrissage** : un appareil ou une entité de l'onglet **Appareils** peut être un point de nourrissage, où les poissons se rassemblent. En faire un d'un nourrisseur ajoute aussi son entité de nourrissage aux sources et y lie le point ; chaque source liste ses points.

### Surveillance

<img src="../img/aquarium/editor_monitoring.png"/>

Les entités pH, ORP, CO2 de la pièce et tests KH, ce qui signale une calibration, les seuils des alarmes et l'état de la surveillance.

Les alarmes comparent le bac à son propre historique récent.

## Niveaux de rendu

Chaque aquarium s'affiche à l'un de trois niveaux ; une carte peut l'abaisser, par exemple sur une tablette murale lente :

| Niveau                  | Affiche                     |
| ----------------------- | --------------------------- |
| **Statique** (`static`) | image, appareils et entités |
| **Lumière** (`light`)   | plus la couleur des lampes  |
| **Complet** (`full`)    | plus poissons et coraux     |

Une photo du local technique avec ses appareils en direct est un très bon aquarium `static`.

## Dans House View

[House View](https://github.com/Elwinmage/ha-house-view-component) dessine votre logement en 3D sur le tableau de bord. La vue aquarium y prend sa place, sur le bac : une zone à la taille de l'aquarium affiche la vue en direct, poissons animés, et un clic l'ouvre dans une fenêtre. Rien à régler dans cette carte : la zone s'ajoute depuis l'éditeur de House View (_Zones cliquables_ → _Ajouter un aquarium_), qui trouve vos aquariums tout seul.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="Démo House View" width="300"/></a>

Le guide complet (éditeur de scène, entités, services, catalogue) est dans le [README de ReefTank](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/fr/README.fr.md).
