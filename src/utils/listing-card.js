// Peças comuns das fichas de restaurantes e alojamentos (src/data/restaurantes.js e
// src/data/hoteis.js). Ficha curta: uma linha de meta («Café · Tradicional · Centro · €»), o nome,
// a descrição e uma lista de pormenores com ícone. Só createElement/textContent: os valores vêm de
// assets/data/*.json.

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Ícone do sprite (src/partials/icons.html), escondido dos leitores de ecrã. */
export function spriteIcon(id) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
}

function isEmpty(value) {
    return value === undefined || value === null || value === '';
}

/** Texto só para leitores de ecrã (o rótulo que à vista é dado pelo ícone ou pelo contexto). */
export function srLabel(text) {
    const span = document.createElement('span');
    span.className = 'sr-only';
    span.textContent = text;
    return span;
}

/** Valor com um rótulo só para leitores de ecrã: «Preço: €». */
export function labelled(label, value) {
    const span = document.createElement('span');
    span.append(srLabel(`${label}: `), String(value));
    return span;
}

/**
 * Linha de meta: partes (texto ou nós) separadas por « · »; as vazias não entram. O espaço antes
 * do ponto não quebra, para uma linha nunca começar por «·».
 */
export function metaLine(className, parts) {
    const p = document.createElement('p');
    p.className = className;
    parts.filter((part) => !isEmpty(part)).forEach((part, i) => {
        if (i) p.append('\u00a0· ');
        p.append(part instanceof Node ? part : String(part));
    });
    return p;
}

/**
 * Lista de pormenores, um por linha, com ícone: items = [{ icon, label, value }]. O rótulo
 * («Morada», «Horário»…) fica só para leitores de ecrã; value é texto ou um nó (ex.: o link de
 * phoneLink). Itens sem valor não entram; sem nenhum, devolve null.
 */
export function detailList(className, items) {
    const ul = document.createElement('ul');
    ul.className = className;
    items.forEach(({ icon, label, value }) => {
        if (isEmpty(value)) return;
        const li = document.createElement('li');
        li.append(spriteIcon(icon), srLabel(`${label}: `), value instanceof Node ? value : String(value));
        ul.appendChild(li);
    });
    return ul.childElementCount ? ul : null;
}

/**
 * Um valor dos dados («Tradicional», «Centro») na língua da página, pela chave de tradução do
 * filtro com o mesmo valor; sem chave (ou sem tradução carregada) fica o original.
 */
export function translateValue(t, keys, value) {
    const key = keys[value];
    return key ? t(key, value) : value;
}

/**
 * Quantos filtros estão escolhidos, no resumo do <details> dos filtros (#filters-active-count):
 * com o painel fechado, é o que mostra que a lista está filtrada.
 */
export function showActiveFilters(t, checkboxes) {
    const badge = document.getElementById('filters-active-count');
    if (!badge) return;
    const n = [...checkboxes].filter((cb) => cb.checked).length;
    badge.hidden = n === 0;
    badge.textContent = n === 0 ? ''
        : n === 1 ? t('ui.filters_active_one', '1 escolhido')
            : t('ui.filters_active', '{n} escolhidos').replace('{n}', n);
}
