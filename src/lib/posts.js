/* Vestido tipográfico de cada artículo. Todo es opcional en blogPosts.js:
   lo que falte se saca del título, la categoría y el resumen. */
const COLOR = { juegos: 'nar', tech: 'az' };
export const MARCA = { nar: '#ff7a42', az: '#0061ff', pla: '#8d8698' };

function lineas(titulo) {
    const palabras = titulo.toUpperCase().split(/\s+/), max = Math.max(11, Math.ceil(titulo.length / 3));
    return palabras.reduce((l, p) => {
        const u = l[l.length - 1];
        if (u && (u + ' ' + p).length <= max) l[l.length - 1] = u + ' ' + p;
        else l.push(p);
        return l;
    }, []);
}

export function vestir(post) {
    const titular = post.titular ?? lineas(post.title);
    const larga = titular.join(' ').split(' ').sort((a, b) => b.length - a.length)[0];
    return {
        ...post,
        titular,
        color: post.color ?? COLOR[post.category] ?? 'pla',
        lee: post.lee ?? larga.replace(/[^\p{L}\p{N}]/gu, ''),
        fechaLarga: new Date(post.date + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }),
        tarjeta: { antes: post.category === 'juegos' ? 'Videojuegos' : 'Técnico', palabra: titular, ancho: 96, despues: post.excerpt, portada: post.excerpt, ...post.tarjeta },
    };
}
