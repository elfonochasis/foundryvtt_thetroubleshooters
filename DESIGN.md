# Diseño

**Escena.** El Pasaporte del personaje, abierto sobre una página de álbum de tebeo francobelga de los sesenta (línea clara). Cada ventana es otro papel de la misma mesa: la amenaza es un expediente con tampón, el chat son viñetas, el equipo son visados sellados.

**Eje.** Viñetas de tinta negra ligeramente torcidas sobre papel crema con una trama de puntos muy tenue (5 % de tinta), para que no estorbe al texto que va directo sobre el fondo. El nombre del personaje es el rótulo del álbum y manda en la página.

## Datos que se ven
| Dato | Cómo se ve |
|---|---|
| Vitalidad | Estrellas de golpe: roja la que tienes, hueca la perdida. Cifra al lado |
| Puntos de Historia | Doce fichas azules; las que faltan, en línea discontinua |
| Habilidades | El tamaño y el color del nombre crecen con el valor (15 gris, 45 naranja, 65 azul, 75 rojo y rotulado) y una barra bajo el nombre |
| Kits activos | Cinco sellos de visado, cada uno de una tinta y una forma |
| Complicaciones | Bocadillos, con una ficha azul por cada forma de ganar Puntos de Historia |
| Ganchos de trama | Billetes troquelados |
| Resultado de una tirada | Cifra grande de tebeo, azul si acierta y roja si falla, con marca ✓ o ✗ y onomatopeya |

## Paleta
Papel `#fbf3dc` · tinta `#14110f` · cian `#19a9e3` · marino `#0f3557` · rojo `#e8392b` · amarillo `#ffd23f` · naranja `#f39c3d` · burdeos `#7a1f2b`. El rojo queda para lo que duele o se tira; el amarillo, para lo que se pulsa.

## Tipografía
Luckiest Guy (rótulos, siempre en mayúsculas) · Comic Neue (texto, 15–16 px) · Special Elite (lo mecanografiado del pasaporte) · Bangers (onomatopeyas). Nada por debajo de 13 px.

## Reglas
- Bordes de 2,5–3 px en tinta, sombra dura desplazada, nunca difuminada. Sin degradados suaves ni brillos.
- Las viñetas giran menos de un grado; los sellos, hasta dos y medio.
- Un solo juego de iconos: game-icons para contenido, Font Awesome para botones.
- Los estados no dependen del color: llevan icono, texto y ✓ o ✗.
- Todo el texto sale de `lang/es.json`.
- La hoja hace scroll vertical y se adapta al ancho de su ventana con consultas de contenedor (640 y 820 px).

Para ver los cambios: `npm run capturas` pinta las plantillas reales con datos de los compendios en `/tmp` o en la carpeta que se le pase.
