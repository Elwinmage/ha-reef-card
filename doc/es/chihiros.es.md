[← Volver a la página principal](README.es.md)

# Bombas dosificadoras Chihiros

La tarjeta dibuja las bombas dosificadoras Chihiros (2 y 4 cabezales) como una Reefdoser EVO: la bomba, un frasco por cabezal con su nivel y los días que dura, el círculo del día (dosificado hoy / dosis diaria) y la cola de las dosis que quedan hoy.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Lo que hace falta

| Integración                                                                                                                                        | Función                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Controla la bomba por Bluetooth: programas, dosis manuales, contadores, recipientes, calibración                                                                      |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Distingue los cabezales para la tarjeta y añade lo que la bomba no tiene: el suplemento de un cabezal, su **dosificación asistida** y sus **tareas de mantenimiento** |

La integración chihiros se usa tal cual, no se le pide nada: el cabezal al que pertenece una entidad solo figura en su identificador único, que una tarjeta no puede leer. ReefTank publica el mapa de las entidades de la bomba, cabezal por cabezal (sensor `doser_heads`, en el dispositivo de la bomba). Sin ReefTank, la tarjeta lo indica en lugar de dibujar la bomba, con un botón para instalarlo desde HACS y otro para añadir la integración; si ReefTank está cargado pero aún no ha mapeado la bomba (versión antigua, bomba encontrada antes de una recarga), un botón abre la integración.

En cuanto controla una bomba, ReefTank descarga los **tests de agua**, los **parámetros** y los **suplementos** del [catálogo ReefTech](https://github.com/Elwinmage/reeftech-catalog) y los mantiene al día (un dispositivo _ReefTank dosing catalog_, con una entidad de actualización por sección, un interruptor de actualización automática y un botón _Actualizar ahora_): los tests que ofrece la dosificación asistida, sus tablas de lectura, los objetivos y tolerancias de los parámetros. Antes de la primera descarga, o sin conexión, se usa la copia incluida en ReefTank.

Funcionan las dos integraciones chihiros, la que esté instalada: la de TheMicDiet (un servicio `set_dosing_schedule`; antes de la 2.0.0, entidades del editor del programa) y la de SH1FT-W (un servicio `set_dosing_program`; solo las antiguas bombas de 4 canales `DYDOSE`). ReefTank lee y escribe cada una a su manera y da a la tarjeta el mismo mapa y el mismo programa. La integración de SH1FT-W no tiene programa de 24 horas, admite un solo periodo personalizado y calibra con su acción `chihiros.calibrate_pump`.

La bomba se reconoce por su fabricante y su modelo (`Chihiros` / `Dosing Pump`); las pantallas, agitadores y calentadores de la misma integración se dejan de lado. La vista sigue el número de cabezales ajustado en la integración chihiros (Configurar): 2 o 4 (8 se dibuja como 4 por ahora).

## La vista

### 1. La bomba

- **⚙**: la calibración. _Calibrar bomba_ abre una reparación de Home Assistant (campana, o Ajustes > Sistema > Reparaciones) que sigue el asistente de la app del fabricante para un cabezal. La tarea de mantenimiento de calibración del cabezal queda luego hecha por sí sola.
- **🔧**: las tareas de mantenimiento de la bomba (naranja cuando una se acerca, parpadeando si está atrasada).

### 2. Un cabezal

- **Círculo**: dosificado hoy frente a la dosis diaria. Toque: configuración del cabezal; mantener: programa encendido/apagado.
- **Vaso**: una dosis manual del volumen ajustado en su diálogo.
- **Frasco**: el suplemento del cabezal, su nivel y los días que dura. Toque: el suplemento, elegido en el catálogo de suplementos como en una ReefDose (imagen, marca, tamaños); luego un botón por tamaño fija el tamaño del recipiente de la integración y marca el frasco lleno. Después, el toque abre el recipiente (tamaño, contenido, rellenado, días restantes, total dosificado, última calibración).

### 3. Configuración del cabezal

- **Programa**: el editor de la ReefDose — única, 24 horas, temporizador, personalizado, los días — con los tipos y el número de dosis o periodos que admite la integración del cabezal. _Guardar_ lo envía a la bomba a través de ReefTank (`reeftank.doser_schedule`); antes no le llega nada.
- **Programa definido en la aplicación Chihiros**: la bomba no puede devolverlo, así que la tarjeta no lo conoce. Mientras no se haya visto un día entero, el círculo muestra lo dosificado sin objetivo; después ReefTank estima el programa según las dosis que cuenta la bomba (volumen, horas con unos 5 minutos de precisión, solo los días en que se vio una dosis; una dosis manual de la aplicación cuenta en ella), para el círculo, la cola y el editor. _Guardar_ sustituye el programa de la aplicación: compruebe antes los días y los volúmenes, y no lo modifique más en la aplicación.
- **Dosificación asistida**: como en una ReefDose (ver [dosificación asistida](reefdose.es.md)): ReefTank propone una dosis diaria a partir de sus tests, registrados en el acuario donde está colocada la bomba (o el único acuario), leídos con un test del catálogo o introducidos. Aplicarla escribe la dosis diaria (o reescala las dosis del temporizador) y guarda el programa. Los tests son los del acuario: basta con corregir o borrar uno allí.

  Del test de agua a la bomba: el KH por titulación, el yodo con una carta de colores y después con [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), que lee el vial en lugar del ojo y envía el valor (valores de ejemplo):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Dosificación asistida en una ReefDose, una Reefdoser EVO y una bomba Chihiros"/>

### 4. Cola

Las dosis que quedan hoy, según los programas única, 24 horas y temporizador de los cabezales cuyo programa está activo (la bomba reparte ella misma un programa personalizado: no se lista).

## Tareas de mantenimiento (ReefTank)

| Tarea                   | Por defecto | Rango                                            |
| ----------------------- | ----------- | ------------------------------------------------ |
| Calibración del cabezal | 4 semanas   | 1 a 26 semanas — hecha sola tras una calibración |
| Cambio de tubo          | 6 meses     | 1 a 24 meses                                     |

## Claves de traducción

La tarjeta y ReefTank encuentran las entidades de la integración chihiros por sus claves de traducción. `scripts/check_third_party.py` las comprueba contra su repositorio en cada commit y cada semana (workflow _Third-party translations_, que abre una pull request cuando una clave se ha renombrado aguas arriba).
