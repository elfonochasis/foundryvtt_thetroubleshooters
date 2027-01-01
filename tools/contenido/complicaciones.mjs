// Complicaciones (páginas 75 a 77). nombre | página | resumen propio | opciones «PH: texto» separadas por «//»
import { clave } from "./base.mjs";
const C = `
Antecedentes criminales|75|Las autoridades te conocen y eres el primer sospechoso de cualquier desmán.|3: la policía aparece en el peor momento, si el Director lo aprueba // 3: -2 puntos en las tiradas sociales durante una escena // 6: la policía te detiene durante toda una escena; te sueltan después
Avaricioso|75|Quieres tu parte y algo más.|3: -2 puntos en las interacciones sociales de una escena por tu avaricia // 6: tu avaricia te enfrenta a la ley o a alguien poderoso y te pierdes una escena importante // 6: tu avaricia convierte en enemigo a un personaje del Director poderoso
Bebedor|76|Eres alcohólico, y la abstinencia también te pasa factura.|3: el alcohol o la abstinencia te dejan Intoxicado // 3: tu alcoholismo te pone en un aprieto con las autoridades // 6: tu alcoholismo te impide participar en una escena importante
Código de honor|76|Hay cosas que no se hacen, por principios.|3: un villano escapa gracias a tu código // 3: aceptas -2 puntos en las acciones que van contra tu código // 6: alguien traiciona tu código de honor
Dormilón|76|Necesitas dormir más que la mayoría.|3: -2 puntos en una tirada de Alerta, Resistencia o iniciativa por un bostezo inoportuno // 6: te pierdes una escena por quedarte dormido
Enamoradizo|76|Te encanta coquetear, sin mala intención.|3: te distraes y tienes -2 puntos en una tirada que no tenga que ver con tus intereses sentimentales // 3: tu momento romántico te causa problemas // 6: una cita te impide participar en una escena importante
Exceso de confianza|76|Puedes con todo; y si no sale, es que no querías.|3: -2 puntos en una de tus habilidades de 65 % o más; decídelo antes de tirar y mantenlo toda la escena
Fobia|76|Un miedo irracional te paraliza. Elige a qué; una fobia rara no dará puntos.|3: -2 puntos en una escena en la que te enfrentas a tu fobia // 6: pierdes todos los turnos de una pelea, sin movimiento ni acción principal // 6: tu fobia te impide participar en una escena importante
Gafe|76|La fortuna no te sonríe.|3: el Director da la vuelta a una de tus tiradas de acción; ganas los puntos cada vez que lo haga
Grosero|76|La etiqueta y tú no os lleváis bien.|3: haces el ridículo por tus modales // 6: te ignoran cuando intentas acciones sociales durante la escena, y te echan si haces algo peligroso o amenazante
Honesto|77|La mentira te incomoda.|3: -2 puntos en las tiradas para mentir o farolear en una escena // 6: tu honestidad te enfrenta a la ley o a alguien poderoso y te pierdes una escena importante // 6: tu honestidad convierte en enemigo a un personaje del Director poderoso
Inolvidable|77|Quien te ve no te olvida.|3: -2 puntos en una tirada de Subterfugio o Sigilo // 6: una vieja aventura te trae problemas porque te recuerdan
Mala reputación|77|Todos hablan de ti, y no bien.|3: -2 puntos en las tiradas de Encanto, Contactos o Estatus de una escena // 6: te echan de una escena porque no quieren a los de tu clase
Menor de edad|77|Implicaciones legales: no puedes comprar alcohol, conducir, tener un arma de fuego ni entrar en ciertos locales; para mucho más necesitas el permiso de tus padres o tutores.|3: fallas una tirada acertada de Encanto o Subterfugio, después de tirar, porque nadie atiende a tus argumentos // 6: tu edad te impide entrar donde ocurre la escena
Parálisis de combate|77|Algo te frena cuando empiezan los golpes.|3: pierdes al menos un asalto de la pelea, sin movimiento ni acción principal // 6: pierdes todos los asaltos de la pelea
Patriota|77|El amor a tu país te nubla a veces el juicio.|3: aceptas fallar una tirada acertada de Investigación o Subterfugio y llegas a una conclusión errónea por patriotismo // 6: recibes un golpe por el rey y la patria cuando el ataque había fallado o se había desviado
Prejuicioso|77|Desprecias a un grupo de personas y se te nota. Elige cuál.|3: -2 puntos en una escena en la que actúas según tus prejuicios
Sin sentido de la orientación|77|Te pierdes hasta saliendo de un armario.|3: -2 puntos en una tirada relacionada con viajes y transporte // 6: te pierdes tanto que no llegas a una escena
`;
export const COMPLICACIONES = C.trim().split("\n").map(l => { const [name, page, resumen, op] = l.split("|"); return { name, key: clave(name), page: Number(page), resumen, options: op.split(" // ").map(x => { const m = x.match(/^(\d): (.+)$/); return { ph: Number(m[1]), text: m[2] }; }) }; });
