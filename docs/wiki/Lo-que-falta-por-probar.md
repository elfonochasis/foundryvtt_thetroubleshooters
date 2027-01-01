# Lo que falta por probar

## Probado en Foundry 14.371, en un mundo real
Con un Director y, después, con un jugador conectado mientras otro Director seguía dentro:

- El mundo arranca sin errores ni avisos en la consola, y las cuatro fuentes cargan.
- Los nueve compendios se ven con su contenido; el jugador no ve ni Amenazas ni Reglas.
- **Creación guiada** completa desde un Pasaporte en blanco: plantilla, talentos, complicación, ganchos, tablas de dados y sellado.
- **Pasaporte:** scroll vertical, el scroll se conserva al repintar, modo edición, guardado de campos y habilidades, Vitalidad y Puntos de Historia con clic, estados con su icono en la ficha, editores de texto.
- **Tiradas:** diálogo, Mayús+clic, marca de experiencia, dar la vuelta con Puntos de Historia y con talento, y sus botones en el chat.
- **Combate:** iniciativa por Alerta con su orden, ataque con objetivo, defensa de un Jefe, daño, aplicar y deshacer.
- **Mesa del Director:** las tres pestañas, desafío de tres tiradas con su resultado, duelo, otros peligros, pedir tirada y tablas.
- **Expediente de amenaza** y hojas de objeto, con sus casillas de habilidades.
- **Macros** de habilidad desde la barra, atajos de teclado, ajustes y botones de los controles de escena registrados.
- **Como jugador:** ve su hoja y sus botones, no ve los del objetivo ni los del Director, y las operaciones que no puede hacer viajan al Director conectado y vuelven.

## Fallos que salieron en esa prueba, corregidos y vueltos a probar en Foundry
- «Improvisar un personaje» no creaba nada.
- Atacar a un Esbirro o Subalterno pedía una defensa que no tienen; ahora el impacto se resuelve solo, y con buen Karma se ofrece dejarlo Fuera de combate.
- La ficha del tablero conservaba el nombre «Pasaporte en blanco» tras la creación.
- Quitar Agotado o Intoxicado desde la ficha del tablero dejaba la Vitalidad máxima reducida.
- Las armas no se podían arrastrar a la barra de macros.
- Se ofrecía dar la vuelta a una tirada aunque el resultado volteado fuera un fallo.

## Probado después, con la versión 1.0.3
- Un combate de dos rondas contra un Jefe: daño, absorber con la protección, perder Vitalidad, deshacer y quedar Herido en su lugar; las acciones del turno se marcan y se limpian al volver el turno.
- Soltar en la hoja talentos, kits y armas de los compendios; el sexto kit entra guardado.
- «Tras la aventura» con siete marcas y una gratuita, y las seis actividades del tiempo de inactividad.

## Sin probar
- Foundry 13.
- Arrastrar con el ratón de verdad: lo probado es el evento de soltar, que es lo que ejecuta el sistema.
- Un jugador atacando mientras un Director humano pulsa los botones del objetivo. Cada mitad está probada por separado.
- Módulos de terceros.

`tools/revisar-en-foundry.js` se pega en la consola del navegador y repasa varios de estos puntos.
