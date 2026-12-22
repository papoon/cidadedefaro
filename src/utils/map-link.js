// map-link.js - Ligação para o mapa centrado num local (mapa.html?local=lat,lng&nome=…).
// Usada pelo mapa (favoritos de locais) e pelo planeador de atividades. O mapa lê-a com
// localDoUrl() em src/data/mapa.js. Relativa de propósito: dentro de /en/ leva ao mapa inglês.

/** mapa.html?local=lat,lng&nome=…&id=node/1&cat=farmacias (id e cat só quando existem). */
export function urlLocal(local) {
    const p = new URLSearchParams();
    p.set('local', `${Number(local.lat).toFixed(6)},${Number(local.lng).toFixed(6)}`);
    if (local.nome) p.set('nome', local.nome);
    if (/^(node|way|relation)\/\d+$/.test(local.id || '')) p.set('id', local.id);
    if (local.tipo) p.set('cat', local.tipo);
    return `mapa.html?${p.toString()}`;
}
