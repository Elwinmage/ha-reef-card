[← Volver a la página principal](README.es.md)

# Monitores Seneye

La tarjeta dibuja los monitores Seneye Reef, Home y Pond tal como son, con los iconos de su frontal cobrando vida: cada uno toma el color de su medida, y una pequeña flecha a su lado indica la tendencia que mide Seneye (sube ↗, baja ↘, estable ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Qué se necesita

| Integración                                                                 | Función                                                                                                                                         |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Lee los monitores desde la nube de Seneye (un dispositivo por acuario): medidas, tarjeta, conexión, mantenimiento                               |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Opcional: guarda el NH3, el NH4 y el O2 del monitor como parámetros del agua del acuario donde está colocado, junto a tus tests (ver más abajo) |

La integración seneye se usa tal cual. No da clave de traducción a sus entidades: la tarjeta las encuentra por los nombres que la integración les da (`sensor.<acuario>_ammonia_nh3`...) y, para una entidad renombrada, por lo que dice de sí misma (clase de dispositivo, nombre). `scripts/check_third_party.py` comprueba esos nombres contra la integración en cada commit y cada semana.

El monitor se reconoce por su dominio (`seneye`); su modelo (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) da nombre a la vista.

## La vista

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Alimentación y nube

- **⏻**: verde mientras el monitor está conectado, rojo cuando Seneye lo indica desconectado.
- **Wi-Fi**: verde mientras las medidas son recientes, naranja (con un «!») cuando la última tiene más de dos horas, rojo y tachado al desconectarse.

### 2. Temperatura, NH3 y pH

Cada dial toma el color de su medida:

| Color   | Significado                                                                         |
| ------- | ----------------------------------------------------------------------------------- |
| Verde   | Dentro del rango de referencia del parámetro                                        |
| Naranja | Fuera del rango, aún dentro de lo aceptable                                         |
| Rojo    | Más allá de lo aceptable (el dial parpadea)                                         |
| Gris    | Sin valor: sin tarjeta, tarjeta caducada o incorrecta, fuera del agua, sin conexión |

Los rangos son los de los parámetros del agua del [catálogo ReefTech](https://github.com/Elwinmage/reeftech-catalog), los mismos que la [tarjeta de parámetros](alarms-parameters.es.md): un NH3 por encima de 0,02 ppm está fuera de rango en cualquier agua. Los rangos de temperatura y pH son de arrecife, así que un Seneye Home o Pond usa para esos dos la alerta que el propio Seneye envía con cada medida (rojo cuando la emite). Puedes definir tus propios rangos en las opciones (ver más abajo).

La flecha junto a un dial es la tendencia que Seneye calcula sobre sus últimas medidas. Al tocar un dial se abre su historial.

### 3. Tarjeta

El anillo se vacía a medida que la tarjeta envejece (anillo completo: 30 días): naranja en sus 7 últimos días, rojo y parpadeante una vez caducada, o cuando el monitor lee una tarjeta incorrecta.

### 4. Fuera del agua, mantenimiento

- **Fuera del agua**: el monitor se vuelve azul y una gota tachada parpadea en su frontal.
- **Mantenimiento** (alertas suspendidas en seneye.me): los diales se atenúan, con una llave.

### 5. Junto al monitor

Las medidas que no tienen sitio en el frontal, cuando el modelo las tiene (Reef): NH4 y O2 (con el punto de su rango), PAR, lux, temperatura de color y luz, cada una con su tendencia; y los días que le quedan a la tarjeta. El estado del monitor aparece en etiquetas junto a su nombre (desconectado, medidas antiguas, fuera del agua, tarjeta incorrecta o caducada, mantenimiento).

**Espectro de luz**: las proporciones de rojo, verde y azul, tituladas PAR o Lux según el widget de seneye.me del que proceden (un Home o un Pond solo tiene Lux). Estos tres porcentajes son todo lo que da Seneye: no se mide ninguna longitud de onda. No están en su API oficial: la integración los lee en el sitio seneye.me, como máximo cada 30 minutos (su opción _Light spectrum_), y desaparecen de la tarjeta cuando no hay un valor reciente.

Con `spectrum_style: curve`, el espectro _bruto_: una curva que pasa por los tres valores. **Son los datos brutos del sensor de 3 colores, todo lo que se puede leer en seneye.me**: no incluyen la corrección que Seneye aplica a sus propios gráficos, por lo que la curva difiere de la de seneye.me. Solo los tres puntos son datos; la forma entre ellos y sus longitudes de onda (465, 545 y 620 nm) son una convención del dibujo. Si falta un color, se muestran las barras en su lugar.

## Opciones

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Opción           | Valores                                          | Efecto                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (por defecto), `gauges`                  | `rings`: el icono dentro de un anillo de su color, con el valor a su izquierda. `gauges`: cada dial es un indicador del rango, con el valor en el centro y una aguja donde se encuentra                                            |
| `side_style`     | `list` (por defecto), `gauges`                   | Aspecto de las medidas junto al monitor                                                                                                                                                                                            |
| `readings`       | lista de medidas                                 | Las medidas que se muestran, en orden: las cuatro primeras que tiene el monitor van en él, las demás a su lado; las que faltan se ocultan. Entre `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | sí (por defecto), `false`                        | Los iconos y símbolos (termómetro, NH3, pH, tarjeta...), en el monitor y a su lado. Sin ellos, el anillo contiene el valor                                                                                                         |
| `show_units`     | sí (por defecto), `false`                        | Las unidades (°C, ppm, pH...), en el monitor y a su lado                                                                                                                                                                           |
| `show_spectrum`  | sí (por defecto), `false`                        | Las proporciones de rojo, verde y azul de la luz junto al monitor, cuando la integración las tiene                                                                                                                                 |
| `spectrum_style` | `bars` (barras, por defecto), `curve` (curva)    | Aspecto del espectro de luz                                                                                                                                                                                                        |
| `water`          | automático (por defecto), `marine`, `freshwater` | Agua para la que se toman los rangos predeterminados. Automático: la del acuario ReefTank donde está colocado el monitor, si no arrecife para un Seneye Reef; un Home o Pond en un agua desconocida usa la alerta de Seneye        |
| `ranges`         | `{medida: [min, bajo, alto, max]}`               | Tus propios rangos, para `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: zona aceptable, bajo/alto: rango de referencia)                                                                                           |

`par` y `lux` no tienen límites habituales: sin `ranges`, su indicador es un simple arco neutro. Déles 0 como mínimo, o estarán en rojo cada noche.

El aspecto se elige en el editor de la tarjeta (_Diales_). En YAML:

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

## Parámetros del agua (ReefTank)

Coloca el monitor en una vista de tu acuario (editor del acuario): ReefTank enlaza entonces su NH3, su NH4 y su O2 con los parámetros del agua de ese acuario. Cada parámetro muestra el más reciente entre tu último test y la medida del monitor, así la tarjeta de parámetros, las alarmas y el historial siguen al Seneye sin escribir ningún test. Su pH puede darse a la vigilancia del acuario como sonda de pH.

## Simulador

El [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) sirve una cuenta Seneye con un monitor Reef y uno Home, y puede reproducir un pico de amoníaco, una tarjeta caducada, una desconexión o un monitor fuera del agua.
