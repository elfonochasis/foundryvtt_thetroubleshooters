/** Acceso a los compendios del sistema: el contenido del juego vive en ellos y se busca por su clave, no por su nombre. */
import { ID, t } from "./config.mjs";
const cache = new Map();
/** Todos los documentos de un compendio del sistema. */
export async function todos(pack) { if (!cache.has(pack)) cache.set(pack, (await game.packs.get(`${ID}.${pack}`)?.getDocuments()) ?? []); return cache.get(pack); }
export const porClave = async (pack, key) => (await todos(pack)).find(d => d.system?.key === key) ?? null;
export const kits = async () => [...(await todos("equipo")), ...(await todos("tecnologia"))];
export function abrirPack(pack) { const p = game.packs.get(`${ID}.${pack}`); return p ? p.render({ force: true }) : void ui.notifications.warn(t("NoPack")); }
/** Saca un resultado de una tabla del compendio y devuelve su texto. */
export async function tiraTabla(nombre, { chat = true } = {}) {
  const tb = (await todos("tablas")).find(x => x.getFlag(ID, "key") === nombre); if (!tb) return null;
  const d = await tb.draw({ displayChat: chat }), r = d.results[0]; return r ? String(r.description ?? r.text ?? r.name ?? "").replace(/<[^>]+>/g, "") : null;
}
