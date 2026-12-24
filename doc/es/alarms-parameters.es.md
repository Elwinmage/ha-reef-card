[← Volver a la página principal](README.es.md)

# Alarma común y parámetros del agua

La Reef Card incluye dos tarjetas pequeñas. No necesitan elegir un dispositivo.

## Alarma común (`custom:reef-alarms-card`)

Un solo indicador para todas las alarmas del arrecife: verde con **OK** mientras todo va bien, rojo con el número de alarmas en cuanto hay una activa. Un toque muestra las alarmas en curso, con su dispositivo y desde cuándo; un toque en una de ellas abre su entidad.

Una alarma es un sensor binario de una integración del arrecife (redsea, aquamedic, reeftank, reef_maintenance) cuya clase indica un problema (problem, safety, moisture para una fuga, battery para una batería baja…) y que está activo.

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

En una [vista de acuario](aquarium.es.md), el editor de escena la añade con **+ Alarma común** (pestaña Dispositivos): una marca que se coloca en cualquier punto de la imagen (requiere reeftank con el rol `alarms`).

## Parámetros del agua (`custom:reef-parameters-card`)

Un gráfico por parámetro seguido (KH, Ca, Mg, Fe…), trazado sobre sus zonas verde (deseada), naranja (aceptable) y roja (peligro); el último valor toma el color de su zona.

Sin `parameters`, la tarjeta sigue lo que las integraciones ya llevan: primero los sensores de química de la integración reeftank — la fuente de referencia, donde se registra un test introducido a mano — y después un cabezal ReefDose en dosificación asistida para una química que reeftank no cubre. En ambos casos, el gráfico se traza con los resultados que guarda la integración, y el botón ✎ los abre para añadir uno en una fecha pasada, corregirlo o eliminarlo. Cualquier otra entidad (un test registrado por una automatización, un resultado ICP…) se traza a partir del historial.

### Seguir un solo acuario

Con `aquarium`, la tarjeta sigue solo ese acuario: los sensores de química registrados en él y los cabezales ReefDose que tiene colocados, nunca los de otro. El editor visual muestra los acuarios y escribe su **id**, no su nombre, así que cambiar el nombre de un acuario — o de una entidad — no altera nada. El título lleva entonces el nombre del acuario, salvo que `title` indique otro.

`parameters` se lee entonces como **ajustes** que se fusionan sobre la lista del acuario: una fuente propia, un `name`, `ranges` o `hide: true` para quitar una química. Una química probada por primera vez aparece sola, y la configuración solo contiene lo que usted ha cambiado.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Sin `aquarium`, la lista sustituye a los valores predeterminados, como siempre, y las químicas de todos los acuarios se mezclan en la misma tarjeta.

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

`ranges` es opcional para `kh ca mg k no2 no3 po4 i fe salinity ph`, que tienen zonas habituales; el atributo `ranges` de la entidad prevalece cuando existe.

### Barra o indicador, colores, agua

Estas opciones se aplican a toda la tarjeta y están todas en el editor visual:

| Opción          | Valores                                             | Efecto                                                                                                                       |
| --------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (predeterminado), `gauge`                     | Una barra con un marcador, o una esfera con una aguja                                                                        |
| `columns`       | automático (por defecto), de `1` a `6`              | Mosaicos por fila, simplificados cuando son estrechos; en el teléfono, los que quepan. Automático: dos, uno en el teléfono   |
| `water`         | automático (predeterminado), `marine`, `freshwater` | Agua para la que se toman los límites predeterminados. Automático: el agua del acuario seguido; sin acuario, arrecife        |
| `stats`         | `true` (predeterminado), `false`                    | Mínimo, media y máximo en la ventana, con la fecha de los extremos                                                           |
| `graph_fill`    | `true` (predeterminado), `false`                    | La superficie bajo las curvas se sombrea con los colores de las zonas                                                        |
| `colors`        | cinco colores                                       | Colores de las zonas: peligro bajo, aceptable bajo, deseado, aceptable alto, peligro alto. `null` conserva el color del tema |

Un parámetro puede tener sus propios `ranges` y `colors`: en el editor, cada color aparece entre los límites de su zona, y ↺ vuelve a los valores predeterminados.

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

La curva toma el color de la zona de cada uno de sus valores, no el del último.

En agua dulce, `temperature ph kh no2 no3 po4 o2` tienen sus propios límites habituales y `nh3 nh4` conservan los suyos; los demás se muestran sin zonas hasta que les dé `ranges`. Los límites predeterminados siguen la unidad del sensor (NH4 en ppb o ppm, °C o °F); los `ranges` que usted escribe están en esa unidad.

`par`, `lux` y `kelvin` (luz) no tienen límites habituales: dependen de los corales y de la hora. Deles `ranges` para obtener un indicador.

### Tamaños (card-mod)

La altura del gráfico y de la barra, y el tamaño del valor, se cambian con [card-mod](https://github.com/thomasloven/lovelace-card-mod). Mantenga `ha-card` al principio de cada regla: sin él, prevalecen los estilos de la tarjeta.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* gráfico */
    ha-card .gauge { height: 18px; } /* barra */
    ha-card .value b { font-size: 34px; } /* valor */
```

### Orden de los parámetros

En el editor visual, las químicas seguidas aparecen primero, en el orden de la tarjeta: arrástrelas por su asa (o use los botones ▲ ▼ si Home Assistant no ha cargado su componente de ordenación). Con un acuario, el orden se escribe en `order`; las químicas que no cita van después, de modo que una química probada por primera vez aparece igualmente, al final. Sin acuario, el orden de `parameters` es el de la tarjeta.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

El indicador nunca baja de cero cuando todos los límites de una química son positivos (una concentración).
