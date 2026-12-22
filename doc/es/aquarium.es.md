[← Volver a la página principal](README.es.md)

# Vista de acuario

La vista de acuario en acción:

[![Ver el video](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Una segunda tarjeta, `custom:reef-aquarium-card`, muestra una foto de su acuario con sus dispositivos y entidades, el agua iluminada por sus lámparas y, si lo desea, peces y corales vivos. Necesita la [integración ReefTank](https://github.com/Elwinmage/ha-reeftank-component), que guarda los acuarios y sus imágenes.

## La vista

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

No hay zonas fijas como en las vistas de los dispositivos: coloque sus dispositivos y entidades donde quiera sobre su imagen.

- **Imagen**: la foto de la vista, o el agua dibujada, teñida por sus lámparas a partir del nivel `light`.
- **Dispositivos y entidades**: un toque en un dispositivo abre su vista en esta tarjeta; en una entidad, su acción habitual. Un dispositivo también puede contornearse en la imagen (rectángulo, lazo o polígono) en lugar de mostrarse como miniatura.
- **Zonas clicables**: una pulsación en una zona clicable abre otra vista del acuario (el sump del mueble, por ejemplo); el botón ← vuelve a la anterior.

## Primeros pasos

1. Añada una **Reef Aquarium Card** a un panel (`custom:reef-aquarium-card`).
2. En su editor, cree un acuario (**Nuevo acuario**) y luego **Editar la escena**.
3. **Vistas**: suba una foto de su acuario, contornee el agua, trace la línea de arena y las rocas.
4. **Dispositivos** y **Luz y corriente**: coloque sus dispositivos y entidades en la imagen, sitúe sus lámparas.
5. **Fauna**: añada sus peces, invertebrados, corales y plantas, y guarde.

De la foto al acuario vivo, unos dos minutos cada uno: contornear el agua y las rocas, añadir la fauna y los dispositivos, seguir las lámparas y, por último, el acuario en House View. Un acuario de agua dulce:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Un acuario de agua dulce creado a partir de una foto"/>

… y un arrecife de 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Un arrecife de 2000 L creado a partir de una foto"/>

La configuración de la tarjeta solo contiene el id del acuario; todo lo demás lo guarda la integración:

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

Con una cuenta en la nube ReefBeat, el acuario de la nube rellena las dimensiones, las lámparas y los atajos de alimentación, y filtra los dispositivos Red Sea.

## El editor de escena

Un diálogo a pantalla completa, abierto desde el editor de la tarjeta, con siete pestañas:

### Acuario

<img src="../img/aquarium/editor_aquarium.png"/>

Nombre, dimensiones, el acuario de la nube correspondiente, luz con la que se tomaron las fotos, nivel de renderizado, oscuridad del agua de noche.

- **Volumen de agua neto (L)**: Acuario y sump, sin rocas ni arena. Lo usa la regulación de dosificación de la ReefDose. → [Regulación de dosificación](reefdose.es.md#regulación-de-dosificación)

### Vistas

<img src="../img/aquarium/editor_views.png"/>

Las imágenes; para cada agua: contorno, línea de arena (delante y detrás), rocas y su profundidad, zonas clicables, fondo dibujado y sus texturas.

- **Arena y rocas**: trace la línea de arena contra el cristal frontal (y contra la pared del fondo cuando la imagen muestra la superficie de la arena) y contornee las rocas con su profundidad: los peces se mantienen sobre la arena, nadan detrás de las rocas y los de fondo se arrastran por ella.
- **Decorado dibujado**: cuando la foto del agua no sirve, el agua puede dibujarse (agua, arena, texturas de roca del catálogo), conservando el resto de la imagen.

### Dispositivos

<img src="../img/aquarium/editor_devices.png"/>

Sus dispositivos y entidades por planta y zona, arrastrados sobre la imagen.

Marque **Ocultar la etiqueta** para mostrar solo el valor y elija su **Color del texto**: la etiqueta se conserva en el editor.

### Luz y corriente

<img src="../img/aquarium/editor_lights.png"/>

Las lámparas que iluminan cada agua y su posición; las bombas que mueven el agua.

- **Vista previa de la luz**: márquela para probar una temperatura de color (de 9.000 a 23.000 K, el rango de la ReefLED) y una intensidad sobre la imagen. No se envía nada a las lámparas.

### Fauna

<img src="../img/aquarium/editor_livestock.png"/>

Peces, invertebrados, corales y plantas. Cada grupo se abre por su cuenta — uno a la vez, las listas se alargan — y dentro una especie solo muestra su imagen y su nombre hasta que la abre con un clic para editarla.

- **Invertebrados**: camarones, cangrejos, ermitaños, caracoles, erizos, estrellas de mar... Cada especie lleva el soporte donde vive, indicado junto a su nombre: la arena, el cristal, la roca, o fijada para siempre. Un camarón o un caracol se desplaza solo; una especie **fijada** (tridacna, espirógrafo) se dibuja donde coloque su sitio, y ondula con la corriente cuando el catálogo indica su flexibilidad. Un camarón pistola cava: de vez en cuando trabaja en la entrada de su madriguera y empuja una nube de arena.
- **Comportamiento**: bancos, nadadores de aguas abiertas, peces de fondo, peces que viven alrededor de un refugio, gobios asomando de su madriguera; de noche los peces se esconden o descansan, bajo un velo que mantiene legible el acuario.
- **Especies**: peces, invertebrados, corales y plantas vienen del [catálogo ReefTank](https://github.com/Elwinmage/reeftank-catalog), descargado y actualizado por la integración. El editor los lista con una miniatura; un nombre que no está en el catálogo nada como un pez genérico.

### Alimentación

<img src="../img/aquarium/editor_feeding.png"/>

Las entidades que registran una alimentación, y dónde cae la comida.

- **Puntos de alimentación**: un dispositivo o una entidad de la pestaña **Dispositivos** puede ser un punto de alimentación, donde se reúnen los peces. Convertir un comedero en uno añade también su entidad de alimentación a las fuentes y vincula el punto a ella; cada fuente lista sus puntos.

### Vigilancia

<img src="../img/aquarium/editor_monitoring.png"/>

Las entidades de pH, ORP, CO2 de la habitación y pruebas de KH, lo que indica una calibración, los umbrales de las alarmas y el estado de la vigilancia.

Las alarmas comparan el acuario con su propio historial reciente.

## Niveles de renderizado

Cada acuario se muestra en uno de tres niveles; una tarjeta puede bajarlo, por ejemplo en una tableta de pared lenta:

| Nivel                   | Muestra                          |
| ----------------------- | -------------------------------- |
| **Estático** (`static`) | imagen, dispositivos y entidades |
| **Luz** (`light`)       | más el color de las lámparas     |
| **Completo** (`full`)   | más peces y corales              |

Una foto del cuarto técnico con sus dispositivos en vivo es un acuario `static` perfectamente válido.

## En House View

[House View](https://github.com/Elwinmage/ha-house-view-component) dibuja su vivienda en 3D en el panel. La vista de acuario ocupa su lugar en ella, sobre el acuario: una zona del tamaño del acuario muestra la vista en directo, con los peces en movimiento, y un toque la abre en una ventana. Nada que ajustar en esta tarjeta: la zona se añade desde el editor de House View (_Zonas pulsables_ → _Añadir un acuario_), que encuentra sus acuarios por sí solo.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="Demo House View" width="300"/></a>

La guía completa (editor de escena, entidades, servicios, catálogo) está en el [README de ReefTank](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/es/README.es.md).
