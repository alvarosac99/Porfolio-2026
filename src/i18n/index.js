/* Idiomas de la portada. El español vive en / y los demás en /<clave>/ */
import es from './es.js';
import en from './en.js';
import fr from './fr.js';
import de from './de.js';
import zhHant from './zh-hant.js';
import zhHans from './zh-hans.js';
import ko from './ko.js';
import vi from './vi.js';
import id from './id.js';
import ms from './ms.js';
import bn from './bn.js';
import ur from './ur.js';

const TEXTOS = { es, en, fr, de, 'zh-hant': zhHant, 'zh-hans': zhHans, ko, vi, id, ms, bn, ur };
const LANG = { 'zh-hant': 'zh-Hant', 'zh-hans': 'zh-Hans' };

export const idiomas = Object.entries(TEXTOS).map(([clave, t]) => ({ clave, lang: LANG[clave] ?? clave, ruta: clave === 'es' ? '/' : `/${clave}/`, nombre: t.nombre }));
export const textos = clave => TEXTOS[clave];
/* «#62|TEXTO» -> línea grande; cualquier otra cosa -> texto corrido */
export function linea(l) {
  if (l[0] !== '#') return { texto: l };
  const [, ancho, texto] = l.match(/^#(?:(\d+)\|)?(.+)$/);
  return { grande: true, ancho, texto };
}
