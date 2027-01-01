# Lo que falta por probar

## Probado
- Las reglas, con los ejemplos del manual: 10 pruebas en `tests/reglas.test.mjs`.
- Una partida corta en un simulador de Foundry: creación, tiradas, Karma, dar la vuelta, ataque, daño y deshacer, estados y Puntos de Historia (`tests/partida.test.mjs`).
- Las hojas, la creación, la Mesa y el chat, pintados con las plantillas reales en varios anchos y revisados en capturas.
- Los nueve compendios compilan con la herramienta oficial de Foundry.
- `tools/trampas.mjs` no da errores.

## Sin probar
**El sistema no se ha abierto todavía en un Foundry real.** Falta, por orden:

1. Que el mundo arranque sin errores en la consola en Foundry 14 y 13.
2. Abrir cada hoja, editar, cambiar de modo y comprobar que se guarda.
3. Arrastrar desde los compendios y a la barra de macros.
4. Un combate con un Director y un jugador conectados: botones del chat según permisos y cambios delegados al Director.
5. Los iconos de estado sobre las fichas.
6. El editor de texto de trasfondo y notas.
7. Los atajos de teclado y los botones de los controles de escena.
8. Desafíos, duelos, otros peligros y tiempo de inactividad de principio a fin.

`tools/revisar-en-foundry.js` se pega en la consola del navegador y repasa varios de estos puntos.
