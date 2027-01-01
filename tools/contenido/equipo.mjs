// Kits de equipo (páginas 117 a 125) y armas sueltas (página 114).
// nombre | PH | contenido | etiquetas | bonificación | requiere | categoría | armas (separadas por «;;») | página
import { arma, clave } from "./base.mjs";
const K = `
Ala delta|1|Ala de tela plegable, bolsa de transporte.|Vuelo sin motor|0||aircraft||117
Arco de competición|2|Arco moderno recurvado equilibrado para competiciones, estuche, 12 flechas, carcaj, protector de brazo, dactilera.||0||weapon|Arco de competición|CaD|5|Disparo único, Precisa|117
Arco largo|2|Arco largo de fresno o tejo, estuche, 12 flechas, carcaj, guardabrazos, lengüeta para los dedos.||0||weapon|Arco largo|CaD|5|Disparo único, Recarga rápida|117
Autogiro|2|Pequeño avión monoplaza o biplaza con hélice y ala autogiratoria, casco de protección.|Vuelo|0||aircraft||117
Avión ultraligero|2|Pequeño avión monoplaza o biplaza con hélice y ala de tela plegable, casco protector.|Vuelo|2||aircraft||117
Avioneta|2|Avión monomotor biplaza, espacio en el hangar, radio.|Vuelo|0||aircraft||117
Ballesta de caza|2|Ballesta moderna de acero con culata de rifle, estuche, 12 virotes, carcaj.||0||weapon|Ballesta|CaD|5|Disparo único|117
Bicicleta|1|Bicicleta, kit de reparación, bomba, cesta, candado.|Recorrido de corta distancia o moverse con tráfico denso|2||vehicle||117
Botellas de buceo|1|Botella, regulador, manómetro, arnés, profundímetro.|Buceo|0||outdoor||117
Caballo|1|Caballo, silla de montar, mantas para la silla, brida, cepillo, cuchillo de herrador, establo.|Viajar por la naturaleza|2||animal||117
Caja de herramientas de electrónica|2|Soldador, hierro para soldadura, bomba de extracción de soldadura, cable de soldadura, multímetro, lupa, pinzas, cables, cables de puente, un surtido de componentes.|Arreglar, crear o reparar aparatos electrónicos|2||tool||118
Caja de herramientas de mecánico|1|Destornilladores variados, llave dinamométrica con puntas, llave ajustable, llave inglesa, martillo, alicates, cúteres.|Arreglar, crear o reparar máquinas|2||tool||118
Cámara|1|Cámara de 35 mm, objetivos, rollos de película, bolsa acolchada.|Documentación y análisis de una localización|2||media||118
Cámara de vídeo|1|Cámara de cine portátil de 8 mm o 16 mm, casetes de película, bolsa acolchada.|Documentación y análisis de eventos|2||media||118
Camioneta|1|Tres asientos, volante, maletero enorme.|Viaje por carretera con una carga grande|0||vehicle||118
Cesta de pícnic|1|Cesta con tapa, manta, comida, vino, platos, tenedores, cuchillos, tazas, sacacorchos.|Pícnic encantador|2||gear||118
Coche compacto|1|Cuatro asientos, volante.|Viaje por carretera|0||vehicle||118
Coche de carreras|2|Uno o dos asientos, volante, sin maletero, jaula antivuelco.|Persecuciones o carreras de coches|2||vehicle||118
Coche de lujo|2|Coche muy cómodo con interior insonorizado, champán, conductor privado.|Impresionar|2|Herencia familiar o Nuevo rico|vehicle||118
Coche deportivo|1|Dos asientos, volante, maletero pequeño.|Persecuciones en coche, viajar con estilo|2||vehicle||119
Coche familiar|1|Cuatro asientos, volante, maletero espacioso, escotilla trasera.|Viaje por carretera|0||vehicle||119
Coche sedán|1|Cuatro asientos, volante, maletero.|Viaje por carretera|0||vehicle||119
Daga|1|Daga, funda.||0||weapon|Daga|Pelea|4|Precisa|119
Equipaje de una noche|1|Mudas de ropa interior, ropa extra, zapatos extra, artículos de higiene, maquillaje (opcional), bolso.|Viaje de una noche cómodo|2||clothes||119
Equipo de acampada|1|Mochila, tienda de campaña, lona, saco de dormir, manta, raciones liofilizadas, cuchillo sencillo, rollo de cuerda, olla, sartén, cerillas, hornillo de camping, silla plegable ligera.|Supervivencia y acampada|2||outdoor||119
Equipo de alpinista|1|Martillo, picos, camalotes, cuerda, ganchos, crampones.|Montañismo|2||outdoor||119
Equipo ártico|1|Ropa interior con forro polar, pantalones de plumón, abrigo de plumón con capucha, guantes o manoplas calientes, botas calientes, crampones, gafas protectoras.|Supervivencia, ártico|2||outdoor||119
Equipo de buceo|1|Gafas de buceo, traje de neopreno, aletas, tubo.|Buceo en superficie y natación|2||outdoor||119
Equipo de caza|1|Botas cómodas, ropa de abrigo y duradera, poncho, manoplas de abrigo, cuchillo, arnés, lona, sombrero molón.|Supervivencia y caza|2||outdoor||119
Equipo de esquí|1|Esquís (de descenso o de fondo), botas de esquí, bastones de esquí.|Desplazamiento por la nieve|2||outdoor||120
Equipo de pintura|1|Caballete portátil, lienzos, bolsa de transporte, pintura al óleo o acrílica, esponjas, pinceles, paleta, espátulas, bloc de dibujo, carbones o lápices, frasco de solución limpiadora para los pinceles.|Pintura y arte|2||media||120
Equipo de playa|1|Traje de baño o bañador, sandalias, vestido de verano o pantalón corto y polo, gafas de sol, sombrero elegante, toalla de playa, sombrilla.|Impresionar en la Riviera|2||clothes||120
Equipo de radioaficionado|1|Transceptor, auricular, clave morse, fuente de alimentación, antena.|Comunicación por radio, muy largo alcance|0||tool||120
Equipo de radio de onda corta|1|Transceptor, auricular, baterías, antena, mochila, maletín.|Comunicación por radio, largo alcance|0||tool||120
Equipo de senderismo|1|Botas cómodas, ropa de abrigo y duradera, manoplas, bastón.|Senderismo y largas marchas|2||outdoor||120
Equipo de supervivencia|1|Cuchillo, brújula, cuerda, cerillas, pedernal y acero, yesca, manta mylar, anzuelo, hilo de pescar, bisturí, pastillas para purificar el agua y dos bengalas empaquetadas en una caja hermética.|Supervivencia|2||outdoor|Cuchillo de supervivencia|Pelea|4|Precisa|120
Escopeta de corredera|2|Escopeta (normalmente de calibre 12), correa, bandolera, 2 recargas.||0||weapon|Escopeta|CaD|7|Corto alcance, Recarga (7-0), Ruidosa|120
Escopeta de dos cañones|2|Escopeta de culata (normalmente de calibre 10 o 12), correa, chaleco de caza, sombrero, 6 recargas.||0||weapon|Escopeta|CaD|7|Corto alcance, Recarga (6-0), Ruidosa|120
Espada samurái|1|Espada, vaina, bola de polvo uchiko, frasco de aceite, paño de algodón.||0||weapon|Katana|Pelea|5|Cortante|120
Estoque|1|Estoque, vaina, piedra de afilar, paño de limpieza.||0||weapon|Estoque|Pelea|5||120
Fajo de dinero|1|Billetes salidos del banco, banda elástica.|Compra: +2 puntos. No hagas preguntas: +2 puntos|2||gear||120
Fusil de asalto|2|Fusil de asalto (normalmente de 7,62 mm), correa, 4 cargadores, bolsa o fundas para los cargadores.||0||weapon|Fusil de asalto|CaD|7|Ruidosa, Recarga (8-0)|120
Ganzúas|1|Ganzúas, maletín.|Abrir cerraduras|2||tool||121
Grabadora de casete|1|Grabadora compacta de casete, microcasete o carrete, micrófono, carretes o casetes de cinta adicionales.|Grabación de sonido|0||media||121
Helicóptero|2|Helicóptero ligero monomotor, flotadores opcionales, espacio en un hangar, radio.|Transporte aéreo versátil|2|Piloto|aircraft||121
Hidroavión|2|Avión monomotor de hélice con pontones, seis asientos y espacio de carga limitado.|Transporte en la naturaleza|2|Piloto|aircraft||121
Instrumento musical|1|Instrumento musical portátil, estuche con correa o asa, partituras musicales, diapasón.|Interpretación musical|2||media||121
Jet privado|2|Avión de 8 o 12 plazas, champán, vino, azafata, espacio en el hangar, piloto, radio, radioteléfono.|Transporte aéreo de lujo|2|Nuevo rico o Herencia familiar|aircraft||121
Juego de laboratorio de química|1|Microscopio, portaobjetos, cubreobjetos, tubos de ensayo, matraces Erlenmeyer, pipetas, tubos de vidrio, catalizadores, reactivos, mechero, alcohol, agua destilada, mascarilla de protección, bastoncillos y toallitas de algodón, maletín.|Análisis o investigación química|2||tool||121
Kit de arqueólogo|1|Pala, pico, paleta, pinceles, recogedor, herramientas de esculpir, herramientas de dentista, cinta métrica, brújula, cordón de nylon, flecha de escala, bolígrafos y cuadernos, un surtido de papel y bolsas de plástico con cierre.|Arqueología o excavación|2||tool||121
Kit de disfraces|1|Peluca, maquillaje, lentillas, discos de algodón.|Disfraces y actuación|2||clothes||121
Kit de forense|1|Brocha para huellas dactilares, cinta adhesiva, bastoncillos de algodón, cinta métrica, tiras indicadoras, bolsas con cierre, bolsas de papel, guantes de látex, pinzas, lupa.|Investigación y documentación forense|2||tool||121
Kit médico|1|Suturas, estetoscopio, manguito de presión arterial, cinta quirúrgica, tijeras, pinzas, medicamentos variados, jeringas y agujas, en un maletín de médico.|Tratar heridas, enfermedades e intoxicaciones|2||tool||121
Kit de primeros auxilios|1|Apósitos, vendas, compresas, toallitas antisépticas, tiritas, tijeras, pinzas, analgésicos suaves (aspirina o paracetamol).|Primeros auxilios|2||tool||122
Linterna|1|Linterna con pilas.|Ver cosas en la oscuridad|2||gear||122
Máquina criptográfica|2|Máquina criptográfica, libro de códigos, bloc de notas, bolígrafo, pilas, estuche para transportar.|Encriptado/desencriptado|0||tool||122
Mascota|1|Mascota, correa o arnés.|Trucos y problemas (9-0)|0||animal||122
Mochila propulsora|2|Cohete grande tamaño mochila, traje de vuelo, casco, protectores de oídos, 30 segundos de vuelo.|Vuelo|0||aircraft||122
Motocicleta|1|Motocicleta, botas, chaparreras, chaqueta, guantes, casco.|Tráfico intenso|2||vehicle||122
Moto de nieve|2|Espacio para 2, puede tirar de un trineo.|Viajar por la nieve|5||vehicle||122
Paracaídas|1|Paracaídas, paracaídas de reserva, arnés, mono cortavientos, gafas protectoras, reloj de pulsera con altímetro.|Paracaídas|0||outdoor||122
Pistola|1|Pistola (normalmente calibre 9 mm Parabellum), funda, 5 cargadores extra, bolsa o fundas para los cargadores.||0||weapon|Pistola|CaD|5|Ruidosa, Corto alcance, Recarga (9-0)|122
Pistola de bolsillo|2|Pistola pequeña (normalmente calibre .25 ACP), funda, correa, 6 recargas.||0||weapon|Pistola de bolsillo|CaD|4|Corto alcance, Recarga (7-0), Ocultable|122
Pistola pesada|2|Pistola (normalmente del calibre 45), funda, 3 cargadores extra, bolsa o fundas para los cargadores.||0||weapon|Pistola pesada|CaD|6|Ruidosa, Corto alcance, Recarga (8-0)|122
Prismáticos|1|Prismáticos, correa, estuche.|Observación a distancia|2||gear||122
Ranchera|1|Tres asientos, volante, zona de carga con laterales bajos y portón trasero.|Viajes por carretera, viajes fuera de carretera, cargas grandes|0||vehicle||122
Revólver|2|Revólver (normalmente calibre .38 Special), funda, 6 recargas, cinturón de munición.||0||weapon|Revólver|CaD|5|Ruidosa, Corto alcance, Recarga (9-0)|123
Revólver pesado|2|Revólver (normalmente calibre .357 Magnum), funda, 4 recargas, cinturón de cartuchos.||0||weapon|Revólver pesado|CaD|6|Ruidoso, Corto alcance, Recarga (8-0)|123
Rifle de caza|1|Rifle (normalmente calibre .250), correa, visor, funda protectora, 4 recargas, bolsas de munición.||0||weapon|Rifle de caza|CaD|7|Ruidosa, Disparo único|123
Rifle de francotirador|2|Rifle o fusil (normalmente de 7,62 mm NATO), correa, visor, funda protectora, 4 cargadores, bolsa o fundas para cargadores.||0||weapon|Rifle de francotirador|CaD|7|Ruidosa, Disparo único, Precisa|123
Scooter|1|Scooter molona, casco, pitón y candado.|Causar impresión: +2 puntos. Viajar con tráfico denso: +2 puntos|2||vehicle||123
Silenciador|1|Silenciador desmontable para pistolas y rifles.|Elimina la etiqueta Ruidosa de las armas de fuego|0||gear||123
Subfusil|2|Subfusil, correa, 4 cargadores, bolsa o fundas para cargadores.||0||weapon|Subfusil|CaD|5|Ruidosa, Recarga (9-0)|123
Traje de etiqueta|1|Traje negro, azul oscuro o blanco, chaleco negro o blanco, camisa de vestir blanca, gemelos, pajarita negra, zapatos de vestir de cuero negro.|Impresionar en ocasiones formales|2||clothes||123
Vehículo 4x4|1|Cuatro asientos, volante, maletero espacioso, escotilla trasera.|Viaje por carretera, viaje fuera de carretera|2||vehicle||123
Vestido de gala|1|Vestido, bolso a juego, maquillaje, perfume, zapatos a juego.|Impresionar en ocasiones formales|2||clothes||123
Walkie-talkie|1|Auricular, pilas, micrófono, correa para el cinturón.|Comunicación por radio de corto alcance|0||tool||123
`;
// Tecnología extraña (páginas 124 y 125): ciencia extraña o tecnología de espionaje.
const X = `
Asistente robot|4|Robot humanoide bípedo o con ruedas con control de voz. Obedece órdenes simples y responde a preguntas sencillas.|Servir té y realizar tareas sencillas|2||weird||124
Caza a reacción|6|Caza monoplaza o biplaza, espacio en el hangar, radio, radar.||0|Piloto, Piloto de combate|weird|Misil aire-aire (4)|CaD|6|Ruidosa, Disparo único, Enorme;;Cañón|CaD|6|Corto alcance, Recarga (9-0), Enorme|124
Cinturón de levitación|4|Un cinturón que permite a una persona levitar y llevar el peso de un adulto. Hay que apagarlo tras dos minutos de uso o se sobrecalienta y deja de funcionar.|Vuelo individual|0||weird||124
Dispararedes|2|Fusil que dispara una red de 2×2 metros que atrapa al objetivo; 12 cartuchos de red, bandolera.||0||weird|Dispararedes|CaD|4|Atrapador, Disparo único|124
Equipo ninja|2|Gi negro con capucha, botas blandas, espada ninja, 6 shurikens, garras de escalada.||0||weird|Espada ninja|Pelea|5|;;Garras de escalada|Pelea|4|Manos libres|Combate sin armas;;Shuriken|Pelea|3|Arrojadiza, Silenciosa, Corto alcance|124
Gafas de visión nocturna|4|Gafas que amplifican la luz y permiten ver en la oscuridad.|Visión nocturna|0||weird||124
Impresora de máscaras|4|Imprime una máscara de goma realista a partir de una foto. Hace falta una peluca a juego, y quizá un bigote o una barba postizos.|Disfraz|5||weird||124
Minisubmarino|4|Submarino para una sola persona. El operador necesita un equipo de buceo.|Viaje submarino|5||weird||124
Mochila propulsora avanzada|4|Cohete grande del tamaño de una mochila, traje de vuelo, casco, protectores de oídos, 5 minutos de vuelo.|Vuelo individual|0|Piloto|weird||124
Octópodo|4|Pequeño platillo volante de Octopus con dos asientos y espacio de carga limitado.|Transporte aéreo versátil|5|Piloto|weird||125
Ordenador casero|1|Unidad principal, almacenamiento de cinta, terminal de teletipo.|Ciencia y cálculos|2||weird||125
Ordenador central|4|Centralita enorme, almacenamiento en cinta y disco, terminal de teletipo, impresora de cinta de teletipo, red avanzada, control por voz. Puede calcular cualquier cosa.|Ciencia y cálculos|5||weird||125
Pistola de rayos|6|Pistola de rayos, funda, 2 paquetes de baterías extra, bolsa de cinturón para los paquetes de baterías.||0||weird|Pistola de rayos|CaD|5|Corto alcance, Recarga (0)|125
Protectores anti-PEI|2|Tapones para los oídos que protegen de los campos de encefalografía inversa y de los ruidos fuertes.|Ignorar los efectos del PEI|0||weird||125
Proyector de encefalografía inversa (PEI)|4|Proyector, trípode, bolsa de transporte con correa, paquete de baterías.|Dar órdenes o persuadir|2||weird||125
Rayo cataléptico|6|Proyector de rayos paralizantes, cable, paquete de baterías de bolsillo, paquete de baterías extra.||0||weird|Rayo disruptor nervioso|CaD|4|Paralizante, Recarga (0)|125
Traje de movilidad espacial|2|Traje espacial ajustado que usa presión mecánica en lugar de presión de aire. Ligero y flexible, no protege de la radiación, de los micrometeoritos ni de las pistolas de rayos.|Paseos espaciales|2||weird||125
`;
function kit(l, rara) {
  const p = l.split("|"), [name, cost, contents, tags, bonus, requires, category] = p, page = Number(p.at(-1)), resto = p.slice(7, -1).join("|");
  if (!Number.isInteger(page) || !category) throw new Error(`kit mal escrito: ${name}`);
  return { name, key: clave(name), cost: Number(cost), contents, tags, bonus: Number(bonus), requires, category, weird: rara, page, weapons: resto ? resto.split(";;").map(arma) : [] };
}
export const KITS = [...K.trim().split("\n").map(l => kit(l, false)), ...X.trim().split("\n").map(l => kit(l, true))];
/** Protección (páginas 26 y 27): el manual da tres ejemplos, sin coste en Puntos de Historia. */
export const PROTECCIONES = [
  { name: "Casco de soldado", dice: 1, nota: "" }, { name: "Chaleco antibalas", dice: 1, nota: "Ponérselo lleva una acción." }, { name: "Armadura de caballero medieval", dice: 3, nota: "Ponérsela lleva media hora." }
].map(x => ({ name: x.name, key: clave(x.name), cost: 0, contents: x.nota, tags: "Limita la tirada de iniciativa y puede dificultar las tiradas de Agilidad o Alerta.", bonus: 0, requires: "", category: "protection", weird: false, page: 26, weapons: [], protection: x.dice }));
/** Tabla de armas (página 114). */
export const ARMAS = `
Pistola o revólver, .25 ACP|CaD|4|Corto alcance, Recarga (7-0), Ocultable
Pistola o revólver, 7,62 mm|CaD|4|Ruidosa, Corto alcance, Recarga (9-0)
Pistola o revólver, 9 mm o .45|CaD|5|Ruidosa, Corto alcance, Recarga (9-0)
Pistola o revólver, .357 Magnum|CaD|6|Ruidosa, Corto alcance, Recarga (8-0)
Escopeta, calibre 12|CaD|7|Ruidosa, Corto alcance, Recarga (7-0)
Rifle de caza, 30-30|CaD|7|Ruidosa, Disparo único
Fusil de asalto, 7,62 mm|CaD|7|Ruidosa, Recarga (8-0)
Fusil de asalto, 5,56 mm|CaD|6|Ruidosa, Recarga (9-0)
Subfusil|CaD|5|Ruidosa, Recarga (9-0)
Ametralladora ligera|CaD|7|Manejo difícil, Ruidosa, Recarga (0)
Ballesta|CaD|5|Disparo único
Arco largo|CaD|5|Disparo único, Recarga rápida
Cuchillo arrojadizo|CaD|4|Arrojadiza, Silenciosa, Corto alcance
Shuriken|CaD|4|Arrojadiza, Silenciosa, Corto alcance, Ocultable
Cóctel molotov|CaD|3|Incendiaria (5-6), Arrojadiza, Corto alcance
Espada|Pelea|5|Cercenadora
Daga|Pelea|4|Precisa
Arma improvisada|Pelea|3|Frágil
Alabarda|Pelea|4|Aparatosa, Cercenadora, Largo alcance
Katana|Pelea|5|Cortante
Espadón|Pelea|5|Aparatosa, Cercenadora
Bastón de pelea|Pelea|3|Barredora, Largo alcance
Estoque|Pelea|5|Precisa
Sable|Pelea|5|Cortante
Lanza|Pelea|4|Aparatosa, Largo alcance
Cachiporra|Pelea|3|No letal
`.trim().split("\n").map(l => ({ ...arma(l), key: clave(l.split("|")[0]), page: 114 }));
