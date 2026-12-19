---
title: "Novedades de diciembre en domótica: WAGO, Home Assistant y ESPHome"
description: "Módulos Matter de WAGO, el parche crítico de Home Assistant 2026.12.2, ESPHome 2026.12 y un panel de Energía más claro."
pubDate: 2026-12-19
category: domotica
tags:
  - domótica
  - Home Assistant
  - Matter
  - ESPHome
  - energía
draft: false
resumen:
  - "WAGO entró a Works with Home Assistant con seis módulos Matter locales (relé 16 A, relé 6 A y control de persianas)."
  - "Home Assistant 2026.12.2 es un parche crítico: actualizalo este fin de semana, también Supervisor y proyectos relacionados."
  - "ESPHome 2026.12 recupera el YAML desde el dispositivo; llevá Home Assistant a 2026.9+ antes de actualizar placas."
  - "El panel de Energía de 2026.12 usa flujos medidos de batería y avisa medidores olvidados."
faq:
  - q: "¿Tengo que actualizar Home Assistant si no uso WAGO?"
    a: "Sí, si estás en 2026.12.1 o una versión anterior. El 11 de diciembre salió Home Assistant 2026.12.2 por vulnerabilidades críticas en orjson. En Home Assistant OS: Ajustes, menú de tres puntos, Buscar actualizaciones. En Container: actualizá la imagen a 2026.12.2."
  - q: "¿Los módulos de WAGO necesitan internet para funcionar?"
    a: "No. Los seis módulos certificados funcionan 100% de forma local con Matter. En la versión Thread hace falta un Thread Border Router. En Home Assistant, la configuración de los módulos se hace desde el propio Home Assistant."
  - q: "¿Puedo actualizar ESPHome si Home Assistant todavía no está en 2026.9?"
    a: "Primero llevá Home Assistant a 2026.9.0 o superior. Si actualizás los dispositivos ESPHome con una versión anterior, Home Assistant recrea todas las entidades de esos dispositivos."
---

Diciembre dejó cuatro novedades que se tocan en una casa con Home Assistant: hardware de obra que habla Matter en local, un parche de seguridad que conviene instalar este fin de semana, una versión de ESPHome que recupera configuraciones perdidas, y un panel de Energía que deja de adivinar lo que la batería ya mide. En Fase Viva juntamos lo publicado, con las fuentes oficiales, y bajamos cada punto a lo que podés hacer vos.

Si todavía estás armando el criterio de la casa —escenas, neutro, caja, red—, empezá por [domótica para tu casa: por dónde empezar](/blog/domotica-para-tu-casa-por-donde-empezar/). Lo de abajo asume que ya hay un servidor, o que estás por sumar módulos detrás de una llave.

## WAGO entra a Works with Home Assistant con seis módulos Matter

El 10 de diciembre de 2026, [Home Assistant anunció](https://www.home-assistant.io/blog/2026/12/10/wago-joins-works-with-home-assistant/) que WAGO ingresó al programa *Works with Home Assistant* con su línea *Home Automation*. WAGO es una marca alemana conocida por sus borneras de conexión rápida con resorte y palanca sin tornillos, la tecnología CAGE CLAMP. Hasta ahora esa fama vivía en el tablero y en la obra. Ahora llega a módulos que se empotran detrás de una llave.

Son seis módulos certificados que funcionan 100% de forma local con Matter, sin depender de la nube. Hay tres modelos, cada uno en versión Wi-Fi y en versión Thread. Para Thread se necesita un Thread Border Router.

- **WAGO Home Relay 16 A** (1DI/1DO; Wi-Fi 2757-1101 / Thread 2757-1102, Europa): pensado para cargas más pesadas que un enchufe inteligente común no suele bancar bien, como lavarropas, secarropas o calefactores eléctricos.
- **WAGO Home Relay 6 A** (2DI/2DO; Wi-Fi 2757-1109 / Thread 2757-1110, Europa): doble canal independiente para cargas livianas, por ejemplo dos circuitos de iluminación, o luz más extractor de baño.
- **WAGO Home Blind Control 3 A** (2DI/2DO; Wi-Fi 2757-1105 / Thread 2757-1106, Europa): control bidireccional para motores de cortinas, persianas o toldos.

Se instalan empotrados detrás de llaves, tomas o controles existentes, y el interruptor de pared sigue funcionando. Usan bornes push-in y palanca, sin herramientas. Tienen certificación VDE y desarrollo bajo procesos de ciberseguridad IEC 62443-4-1. Las referencias que publicó Home Assistant corresponden a Europa: antes de comprar, confirmá qué versión se consigue en tu país.

Durante la certificación, Home Assistant incorporó las opciones de configuración de los módulos, como el tipo de tecla y los tiempos de recorrido de persianas. En Home Assistant no hace falta usar la app de WAGO para configurarlos.

### Por qué importa, y qué mirar antes de empotrar

Que un fabricante clásico de conexiones eléctricas de obra y tablero traiga hardware certificado y local con Matter cambia el punto de partida. El módulo deja de ser un aparatito de living y pasa a ser una pieza de la instalación: se esconde en la caja, respeta la llave de siempre, y habla con Home Assistant sin mandar la casa a un servidor ajeno. Eso no reemplaza el tablero, las protecciones ni el criterio de carga. Suma una forma de automatizar que se parece más a la electricidad de la casa.

Antes de empotrar un módulo detrás de una caja, mirá tres cosas concretas.

- El espacio real en la caja. Un módulo que entra a presión recalienta y afloja conexiones.
- La presencia de neutro, si el circuito lo requiere. En muchas casas, en la caja de la llave solo está el cable que la llave corta.
- La corriente nominal de la carga. Un relé de 16 A, uno de 6 A y un control de persianas de 3 A no son intercambiables. El lavarropas, el circuito de luces y el motor de la cortina piden piezas distintas.

El tablero sigue siendo el mapa. Si vas a sumar un calefactor o un lavarropas a un relé, conviene que ese circuito se entienda, como está en [cómo elegir el tablero eléctrico](/blog/como-elegir-el-tablero-electrico/). Y si la instalación da señales de calor, cortes o empalmes flojos, primero va la revisión: [las señales están acá](/blog/senales-de-que-tu-instalacion-electrica-pide-revision/).

## Home Assistant 2026.12.2: un parche crítico para instalar ya

El 11 de diciembre, [Home Assistant publicó una actualización de seguridad crítica](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/). El día anterior, investigadores de Trail of Bits divulgaron vulnerabilidades críticas en `orjson`, la librería de Python que Home Assistant usaba para procesar JSON. Esas fallas podían permitir ejecución de código arbitrario al serializar datos no confiables, o alterar lo que la aplicación lee al parsear JSON no confiable.

No hubo evidencia de explotación en instancias reales. El proyecto lanzó de inmediato **Home Assistant 2026.12.2** y Supervisor 2026.12.2, y reemplazó `orjson` por `meteorjson`, un fork de Trail of Bits con las correcciones.

Como medida preventiva, Nabu Casa desactivó el acceso remoto mediante **Home Assistant Link** (antes Home Assistant Cloud) para instancias en 2026.12.1 o anteriores, hasta que actualicen. También se publicaron actualizaciones para ESPHome y Music Assistant.

### Cómo actualizar, y por qué no dejarlo para después

En Home Assistant OS: Ajustes, menú de tres puntos, Buscar actualizaciones. En Container: actualizá la imagen a 2026.12.2. Si usás ESPHome o Music Assistant, actualizá también esos proyectos.

Un servidor que controla luces, accesos y consumos de la casa es parte de la instalación, igual que el tablero. Mantenerlo al día es mantenimiento básico. El parche de este mes es el recordatorio: la casa inteligente también se cuida con versiones, no solo con módulos nuevos.

## ESPHome 2026.12.0: rescatar el YAML desde el dispositivo

El 16 de diciembre salió [ESPHome 2026.12.0](https://esphome.io/blog/2026/12/16/esphome-2026-12/). En ESP32 pasa por defecto a **ESP-IDF 6.1.1** y **Arduino 4.0.0**.

El firmware queda más liviano. Los builds para ESP8266 quedan entre 5 y 7 KB más chicos. Las actualizaciones OTA comprimidas descomprimen alrededor de 5 veces más rápido. Al mover las listas de entidades a flash se ahorran entre 64 y 704 bytes de RAM, según la configuración.

El componente nuevo que más se agradece en una casa real es `store_yaml`: permite descargar la configuración YAML desde un dispositivo que ya está corriendo. Sirve cuando se pierde el backup, o cuando hay que mantener una placa instalada hace meses y el archivo original ya no está a mano. La versión también suma soporte de redes solo IPv6 en ESP32, `rs485_frame` y `canopen`.

### Antes de actualizar ESPHome

Hay tres puntos que conviene resolver primero.

1. Llevá Home Assistant a **2026.9.0 o superior**. Si no, recrea todas las entidades de los dispositivos actualizados.
2. En ESP32, cambiá `neopixelbus` por `esp32_rmt_led_strip`.
3. En cortinas, renombrá el trigger `on_open` a `on_opened`.

Si además tenés pendiente el parche 2026.12.2, ese va primero. Después, ESPHome.

## Home Assistant 2026.12: un panel de Energía más claro con baterías y medidores

El 2 de diciembre salió [Home Assistant 2026.12](https://www.home-assistant.io/blog/2026/12/02/release-202612/). El cambio que más se nota en una casa con solar o con medidores sueltos está en el panel de Energía.

**Baterías medidas en vez de estimadas.** Si la batería domiciliaria reporta flujos por dirección —desde red, desde solar, hacia la casa y hacia la red—, el panel usa los valores reales y deja de estimarlos. También deja elegir un sensor para la capacidad utilizable.

**Medidores olvidados.** En *Ajustes > Energía* ahora avisa qué medidores de electricidad, gas o agua ya existen en Home Assistant y todavía no se agregaron al panel.

La misma versión suma dispositivos individuales de gas, como cocina o caldera; el costo neto del período, descontando la energía inyectada a la red; un diálogo visual para cortinas y persianas; soporte unificado para múltiples pulsaciones en botones (doble clic, triple clic, mantener apretado); y el cambio de nombre de Home Assistant Cloud a Home Assistant Link.

El diálogo de cortinas y las pulsaciones múltiples se cruzan con el hardware de este mes: un control de persianas empotrado, o una tecla que sigue en la pared, se usan mejor cuando la interfaz entiende abrir, cerrar y el gesto de todos los días.

## Un orden para este fin de semana

1. Actualizá Home Assistant a 2026.12.2, y Supervisor si corresponde. Si usás ESPHome o Music Assistant, actualizalos también.
2. Si tenés dispositivos ESPHome, confirmá que Home Assistant esté en 2026.9.0 o superior, revisá `neopixelbus` y `on_open`, y recién ahí actualizá las placas.
3. En *Ajustes > Energía*, mirá si hay medidores olvidados y, si la batería reporta flujos por dirección, pasá el panel a valores medidos.
4. Si estás mirando módulos para empotrar, anotá la carga, el espacio de la caja y si hay neutro, antes de elegir entre 16 A, 6 A o el control de persianas.

La domótica de diciembre se parece a la de siempre: primero el orden de la casa, después el aparato. Este mes ese orden incluye una versión al día.
