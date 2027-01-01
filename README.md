[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# The Troubleshooters para Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con Helmgast ni con Shadowlands. *The Troubleshooters* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas el manual. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_thetroubleshooters?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_thetroubleshooters/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_thetroubleshooters/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_thetroubleshooters/releases)

Sistema no oficial para *The Troubleshooters*, el juego de aventuras de acción al estilo del tebeo francobelga, en **Foundry VTT v14**, compatible con v13. Interfaz y compendios en **español**, listos para traducir.

![El Pasaporte](docs/capturas/pasaporte.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_thetroubleshooters/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

> Las reglas están comprobadas con los ejemplos del manual en pruebas automáticas, y el sistema se ha probado en Foundry 14.371 con un Director y un jugador. En [Lo que falta por probar](docs/wiki/Lo-que-falta-por-probar.md) está lo probado y lo que falta.

La [wiki](https://github.com/elfonochasis/foundryvtt_thetroubleshooters/wiki) explica cómo se usa en Foundry: la hoja, las tiradas, las herramientas del Director y los ajustes.

## El Pasaporte

- **Pulsa** una habilidad o un arma para tirar. **Mayús+clic** tira sin preguntar.
- La Vitalidad son estrellas de golpe y los Puntos de Historia, doce fichas: se tocan para corregirlos.
- Los cinco kits activos son visados sellados; el resto espera en casa.
- Cada complicación trae sus botones para ganar Puntos de Historia.
- **Fija** con la chincheta las habilidades que más uses y **arrastra** habilidades y armas a la barra de macros.

![Habilidades](docs/capturas/pasaporte-2.jpg)
![Talentos, complicaciones y visados](docs/capturas/pasaporte-3.jpg)

La **creación guiada** sigue los pasos del manual con sus quince plantillas, o sin plantilla, y avisa de lo que falta.

![Creación](docs/capturas/creacion.jpg)

## En la mesa

![Tarjetas de chat](docs/capturas/chat.jpg)

- **Tiradas de porcentaje** con los modificadores en puntos sobre las unidades, o la regla opcional del 5 % por punto.
- **Karma** en los dobles, dar la vuelta a la tirada con Puntos de Historia o con un talento, repetir, fallar a propósito y tiradas enfrentadas, todo desde la tarjeta.
- **Combate:** iniciativa por Alerta, ataques con sus opciones, munición y encasquillamientos, defensa enfrentada, dados de daño que explotan, protección, y perder Vitalidad o quedar Herido o En peligro de muerte. Cada daño se puede deshacer.
- **Desafíos y duelos** con su marcador y su tabla de resultados.
- **Tras la aventura:** marcas de experiencia, mejoras gratuitas y tiempo de inactividad.
- **Mesa del Director** (Mayús+M): el grupo de un vistazo, la hoja de pistas y las herramientas de escena.

![Expediente de amenaza](docs/capturas/expediente.jpg)

## Compendios

15 plantillas, 56 talentos, 18 complicaciones, 80 kits y protecciones, 17 inventos de tecnología extraña, 26 armas, 52 amenazas, 3 tablas de creación y la pantalla del Director. Todo con resúmenes propios y la página del manual donde está el texto completo.

## Dudas del manual

Lo que el manual deja abierto o se contradice, y cómo lo resuelve el sistema, está en [Dudas del manual](docs/wiki/Dudas-del-manual.md). Nada se ha inventado: donde hay duda, se elige la lectura más literal y se apunta.

## Errores y otros sistemas

En Foundry, **Ajustes → The Troubleshooters → Avisar de un error** prepara el informe con la versión y los módulos activos. También puedes abrir una [incidencia](https://github.com/elfonochasis/foundryvtt_thetroubleshooters/issues). El resto de mis sistemas y módulos está en el [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt).

## Desarrollo

```
npm install
npm run textos     # tools/textos.txt → lang/es.json
npm run iconos     # game-icons → assets/iconos
npm run check && npm test
npm run capturas   # pinta las hojas con datos reales
```

Código con licencia MIT. Créditos de fuentes e iconos en [CREDITOS.md](CREDITOS.md).
