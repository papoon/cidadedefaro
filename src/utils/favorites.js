// favorites.js - Favoritos e listas pessoais, guardados só neste dispositivo (localStorage).
//
// - Favoritos: faroGuide_favorites = [{ id, type, title, url, metadata, addedAt }]
// - Listas:    faroGuide_favoriteLists = [{ id, name, itemIds: [id de favorito], createdAt }]
//   Uma lista guarda referências a favoritos: remover um favorito tira-o de todas as listas.
// - Exportar/importar: JSON { format, version: 2, exportedAt, favorites, lists }. Também se
//   importa o formato antigo (só o array de favoritos).
// - Botões declarativos: qualquer elemento com id e data-favorite="<tipo>" recebe um botão ⭐
//   (título: [data-favorite-title] ou o primeiro h2/h3; ver initDeclarativeFavorites).

import { isSameOriginUrl } from './sanitize.js';

const STORAGE_KEY = 'faroGuide_favorites';
const LISTS_KEY = 'faroGuide_favoriteLists';
const EXPORT_FORMAT = 'faro-formoso-favoritos';
const MAX_LIST_NAME = 60;
const MAX_TEXT = 500;

/**
 * Categorias apresentadas em favoritos.html, por esta ordem. Tipos sem categoria própria
 * (ex.: 'location' do mapa) vão para "Locais".
 */
const CATEGORIES = [
    { key: 'page', types: ['page'], label: 'favorites.type_pages', fallback: 'Páginas' },
    { key: 'service', types: ['service'], label: 'favorites.type_services', fallback: 'Serviços' },
    { key: 'event', types: ['event'], label: 'favorites.type_events', fallback: 'Eventos e atividades' },
    { key: 'restaurant', types: ['restaurant'], label: 'favorites.type_restaurants', fallback: 'Restaurantes' },
    { key: 'hotel', types: ['hotel'], label: 'favorites.type_hotels', fallback: 'Alojamento' },
    { key: 'roteiro', types: ['roteiro'], label: 'favorites.type_routes', fallback: 'Roteiros' },
    { key: 'location', types: null, label: 'favorites.type_locations', fallback: 'Locais' }
];

/** Categoria (key de CATEGORIES) de um tipo de favorito */
function categoryOf(type) {
    const found = CATEGORIES.find((c) => c.types && c.types.includes(type));
    return found ? found.key : 'location';
}

const t = (key, fallback) => {
    const value = window.i18n?.t?.(key);
    return typeof value === 'string' ? value : fallback;
};

/**
 * Só páginas deste site (relativas ou da mesma origem): os favoritos vêm do localStorage ou de um
 * ficheiro importado, e o site nunca cria favoritos para outros sites. Um ficheiro alterado não
 * consegue pôr nos favoritos uma ligação para um site falso.
 */
function safeHref(url) {
    const value = String(url || '');
    if (!isSameOriginUrl(value, window.location.href)) return '#';
    return new URL(value, window.location.href).href;
}

const text = (value) => (typeof value === 'string' ? value.trim().slice(0, MAX_TEXT) : '');
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Valida e normaliza um favorito lido de fora (ficheiro importado). null se inválido. */
function sanitizeFavorite(raw) {
    if (!isPlainObject(raw)) return null;
    const id = text(raw.id);
    const type = text(raw.type);
    if (!id || !/^[a-z][a-z0-9_-]{0,29}$/.test(type)) return null;
    const url = text(raw.url);
    const addedAt = new Date(raw.addedAt);
    let metadata = {};
    if (isPlainObject(raw.metadata)) {
        try { metadata = JSON.parse(JSON.stringify(raw.metadata)); } catch (e) { metadata = {}; }
    }
    return {
        id,
        type,
        title: text(raw.title) || id,
        url: safeHref(url) === '#' ? '' : url,
        metadata,
        addedAt: Number.isNaN(addedAt.getTime()) ? new Date().toISOString() : addedAt.toISOString()
    };
}

/** Valida e normaliza uma lista lida de fora. null se inválida. */
function sanitizeList(raw) {
    if (!isPlainObject(raw)) return null;
    const id = text(raw.id);
    const name = text(raw.name).slice(0, MAX_LIST_NAME);
    if (!id || !name) return null;
    const itemIds = Array.isArray(raw.itemIds) ? [...new Set(raw.itemIds.map(text).filter(Boolean))] : [];
    const createdAt = new Date(raw.createdAt);
    return {
        id,
        name,
        itemIds,
        createdAt: Number.isNaN(createdAt.getTime()) ? new Date().toISOString() : createdAt.toISOString()
    };
}

/**
 * Lê um ficheiro exportado (formato novo ou array antigo).
 * @returns {{ favorites: Array, lists: Array, skipped: number } | null} null se não for um export válido
 */
function parseExport(jsonData) {
    let data;
    try { data = JSON.parse(jsonData); } catch (e) { return null; }
    let rawFavorites;
    let rawLists = [];
    if (Array.isArray(data)) {
        rawFavorites = data;
    } else if (isPlainObject(data) && Array.isArray(data.favorites)) {
        rawFavorites = data.favorites;
        if (Array.isArray(data.lists)) rawLists = data.lists;
    } else {
        return null;
    }
    const favorites = [];
    const seen = new Set();
    let skipped = 0;
    for (const raw of rawFavorites) {
        const fav = sanitizeFavorite(raw);
        if (!fav || seen.has(fav.id)) { skipped++; continue; }
        seen.add(fav.id);
        favorites.push(fav);
    }
    const lists = rawLists.map(sanitizeList).filter(Boolean).map((list) => ({
        ...list,
        itemIds: list.itemIds.filter((id) => seen.has(id))
    }));
    return { favorites, lists, skipped };
}

function newId(prefix) {
    const random = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${Date.now().toString(36)}${random}`;
}

/**
 * Classe para gerir favoritos e listas no LocalStorage
 */
class FavoritesManager {
    constructor() {
        this.storageKey = STORAGE_KEY;
        this.listsKey = LISTS_KEY;
        this.favorites = this.loadFavorites();
        this.lists = this.loadLists();
    }

    /** @returns {Array} favoritos guardados (vazio se não houver ou estiver corrompido) */
    loadFavorites() {
        try {
            const data = JSON.parse(localStorage.getItem(this.storageKey));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('Erro ao carregar favoritos:', error);
            return [];
        }
    }

    /** @returns {Array} listas guardadas */
    loadLists() {
        try {
            const data = JSON.parse(localStorage.getItem(this.listsKey));
            return Array.isArray(data) ? data.map(sanitizeList).filter(Boolean) : [];
        } catch (error) {
            console.error('Erro ao carregar listas de favoritos:', error);
            return [];
        }
    }

    /** Guarda favoritos e listas e avisa a interface (evento favoritesUpdated) */
    saveFavorites() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.favorites));
            localStorage.setItem(this.listsKey, JSON.stringify(this.lists));
        } catch (error) {
            console.error('Erro ao guardar favoritos:', error);
        }
        this.updateFavoritesCount();
        window.dispatchEvent(new CustomEvent('favoritesUpdated', {
            detail: { count: this.favorites.length }
        }));
    }

    /**
     * Adiciona item aos favoritos
     * @param {string} id - ID único do item
     * @param {string} type - page, service, event, restaurant, hotel, location, roteiro
     * @param {string} title - Título do item
     * @param {string} url - URL do item (relativo)
     * @param {Object} metadata - Metadados (ex.: i18nKey para traduzir o título)
     */
    addFavorite(id, type, title, url, metadata = {}) {
        if (this.isFavorite(id)) return false;
        this.favorites.push({ id, type, title, url, metadata, addedAt: new Date().toISOString() });
        this.saveFavorites();
        return true;
    }

    /** Remove o favorito (e tira-o de todas as listas) */
    removeFavorite(id) {
        const initialLength = this.favorites.length;
        this.favorites = this.favorites.filter((fav) => fav.id !== id);
        if (this.favorites.length === initialLength) return false;
        this.lists.forEach((list) => { list.itemIds = list.itemIds.filter((itemId) => itemId !== id); });
        this.saveFavorites();
        return true;
    }

    isFavorite(id) {
        return this.favorites.some((fav) => fav.id === id);
    }

    getFavorite(id) {
        return this.favorites.find((fav) => fav.id === id) || null;
    }

    /** @returns {Array} cópia dos favoritos */
    getAllFavorites() {
        return [...this.favorites];
    }

    getFavoritesByType(type) {
        return this.favorites.filter((fav) => fav.type === type);
    }

    /** Favoritos de uma categoria de CATEGORIES (ex.: 'location' inclui tipos sem categoria) */
    getFavoritesByCategory(category) {
        return this.favorites.filter((fav) => categoryOf(fav.type) === category);
    }

    /** Remove todos os favoritos (as listas ficam, vazias), depois de confirmar */
    clearAllFavorites() {
        const confirmMsg = t('favorites.confirm_clear_all', 'Tem certeza que deseja remover todos os favoritos?');
        if (!confirm(confirmMsg)) return false;
        this.favorites = [];
        this.lists.forEach((list) => { list.itemIds = []; });
        this.saveFavorites();
        return true;
    }

    // ---------- Listas personalizadas ----------

    /** @returns {Array} cópia das listas */
    getLists() {
        return this.lists.map((list) => ({ ...list, itemIds: [...list.itemIds] }));
    }

    getList(listId) {
        const list = this.lists.find((l) => l.id === listId);
        return list ? { ...list, itemIds: [...list.itemIds] } : null;
    }

    /**
     * Cria uma lista. O nome não pode estar vazio nem repetir outro (sem contar maiúsculas).
     * @returns {Object|null} a lista criada, ou null
     */
    createList(name) {
        const clean = text(name).slice(0, MAX_LIST_NAME);
        if (!clean || this.hasListNamed(clean)) return null;
        const list = { id: newId('lista'), name: clean, itemIds: [], createdAt: new Date().toISOString() };
        this.lists.push(list);
        this.saveFavorites();
        return { ...list, itemIds: [] };
    }

    hasListNamed(name, exceptId = null) {
        const wanted = text(name).toLocaleLowerCase();
        return this.lists.some((l) => l.id !== exceptId && l.name.toLocaleLowerCase() === wanted);
    }

    renameList(listId, name) {
        const list = this.lists.find((l) => l.id === listId);
        const clean = text(name).slice(0, MAX_LIST_NAME);
        if (!list || !clean || this.hasListNamed(clean, listId)) return false;
        list.name = clean;
        this.saveFavorites();
        return true;
    }

    deleteList(listId) {
        const before = this.lists.length;
        this.lists = this.lists.filter((l) => l.id !== listId);
        if (this.lists.length === before) return false;
        this.saveFavorites();
        return true;
    }

    /** Põe um favorito numa lista (só favoritos que existem) */
    addToList(listId, favoriteId) {
        const list = this.lists.find((l) => l.id === listId);
        if (!list || !this.isFavorite(favoriteId) || list.itemIds.includes(favoriteId)) return false;
        list.itemIds.push(favoriteId);
        this.saveFavorites();
        return true;
    }

    removeFromList(listId, favoriteId) {
        const list = this.lists.find((l) => l.id === listId);
        if (!list || !list.itemIds.includes(favoriteId)) return false;
        list.itemIds = list.itemIds.filter((id) => id !== favoriteId);
        this.saveFavorites();
        return true;
    }

    isInList(listId, favoriteId) {
        return Boolean(this.lists.find((l) => l.id === listId)?.itemIds.includes(favoriteId));
    }

    /** Favoritos de uma lista, pela ordem em que foram adicionados à lista */
    getListItems(listId) {
        const list = this.lists.find((l) => l.id === listId);
        if (!list) return [];
        return list.itemIds.map((id) => this.getFavorite(id)).filter(Boolean);
    }

    // ---------- Exportar / importar ----------

    /** Contador na barra do topo e na barra de separadores (telemóvel) */
    updateFavoritesCount() {
        const count = this.favorites.length;
        document.querySelectorAll('.favorites-count').forEach((countElement) => {
            countElement.textContent = count;
            countElement.style.display = count > 0 ? 'inline-block' : 'none';
        });
    }

    /** @returns {string} JSON com favoritos e listas */
    exportFavorites() {
        return JSON.stringify({
            format: EXPORT_FORMAT,
            version: 2,
            exportedAt: new Date().toISOString(),
            favorites: this.favorites,
            lists: this.lists
        }, null, 2);
    }

    /**
     * Importa um ficheiro exportado.
     * @param {string} jsonData
     * @param {'merge'|'replace'} mode - merge junta aos atuais (sem duplicar); replace substitui tudo
     * @returns {{ added: number, skipped: number, lists: number } | false} false se o ficheiro não for válido
     */
    importFavorites(jsonData, mode = 'merge') {
        const parsed = parseExport(jsonData);
        if (!parsed) return false;

        if (mode === 'replace') {
            this.favorites = parsed.favorites;
            this.lists = parsed.lists;
            this.saveFavorites();
            return { added: parsed.favorites.length, skipped: parsed.skipped, lists: parsed.lists.length };
        }

        let added = 0;
        let skipped = parsed.skipped;
        for (const fav of parsed.favorites) {
            if (this.isFavorite(fav.id)) { skipped++; continue; }
            this.favorites.push(fav);
            added++;
        }
        let listsAdded = 0;
        for (const incoming of parsed.lists) {
            // Mesma lista (id) ou mesmo nome: junta os itens; senão cria
            const existing = this.lists.find((l) => l.id === incoming.id)
                || this.lists.find((l) => l.name.toLocaleLowerCase() === incoming.name.toLocaleLowerCase());
            if (existing) {
                existing.itemIds = [...new Set([...existing.itemIds, ...incoming.itemIds])];
            } else {
                this.lists.push(incoming);
                listsAdded++;
            }
        }
        this.saveFavorites();
        return { added, skipped, lists: listsAdded };
    }
}

// Instância global
const favoritesManager = new FavoritesManager();

/** Título do favorito na língua atual (metadata.i18nKey), ou o título guardado */
function displayTitle(item) {
    const key = item?.metadata?.i18nKey;
    return (key && t(key, null)) || item.title;
}

/** Estado (estrela cheia, aria-pressed, rótulo) de um botão ⭐ */
function syncFavoriteButton(button) {
    const isFav = favoritesManager.isFavorite(button.getAttribute('data-id'));
    button.classList.toggle('is-favorite', isFav);
    button.setAttribute('aria-pressed', String(isFav));
    const label = isFav
        ? t('favorites.remove_from_favorites', 'Remover dos favoritos')
        : t('favorites.add_to_favorites', 'Adicionar aos favoritos');
    button.setAttribute('title', label);
    button.setAttribute('aria-label', label);
}

// Um só listener para todos os botões: o favorito pode mudar noutro botão ou noutra aba
const syncAllButtons = () => document.querySelectorAll('.btn-favorite[data-id]').forEach(syncFavoriteButton);
window.addEventListener('favoritesUpdated', syncAllButtons);
document.addEventListener('i18nLoaded', syncAllButtons);

/**
 * Cria botão de favorito
 * @param {string} id - ID do item
 * @param {string} type - Tipo do item
 * @param {string|Function} title - Título do item (ou função que o devolve no momento do clique)
 * @param {string} url - URL do item
 * @param {Object} metadata - Metadados opcionais
 * @returns {HTMLElement}
 */
function createFavoriteButton(id, type, title, url, metadata = {}) {
    const getTitle = typeof title === 'function' ? title : () => title;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-favorite';
    button.setAttribute('data-id', id);
    button.setAttribute('data-type', type);
    button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-star"></use></svg>';

    syncFavoriteButton(button);

    button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (favoritesManager.isFavorite(id)) {
            favoritesManager.removeFavorite(id);
            showNotification(t('favorites.removed_from_favorites', 'Removido dos favoritos'), 'info');
        } else {
            favoritesManager.addFavorite(id, type, getTitle(), url, metadata);
            showNotification(t('favorites.added_to_favorites', 'Adicionado aos favoritos'), 'success');
        }
        // O botão pode ainda não estar no documento (ficha do mapa antes de abrir)
        syncFavoriteButton(button);
    });

    return button;
}

/** Nome do ficheiro desta página (para guardar url relativos: dentro de /en/ levam à página inglesa) */
function currentPageFile() {
    return window.location.pathname.split('/').pop() || 'index.html';
}

/**
 * Botão ⭐ em cada elemento [data-favorite] com id. O título vem de [data-favorite-title] ou do
 * primeiro h2/h3; a chave data-i18n do título fica em metadata.i18nKey para o mostrar na
 * língua de quem abre os favoritos.
 */
function initDeclarativeFavorites(root = document) {
    root.querySelectorAll('[data-favorite][id]').forEach((el) => {
        if (el.querySelector(':scope > .card-favorite')) return;
        const titleEl = el.querySelector('[data-favorite-title]') || el.querySelector('h2, h3');
        if (!titleEl) return;
        const i18nKey = titleEl.getAttribute('data-i18n')
            || titleEl.querySelector('[data-i18n]')?.getAttribute('data-i18n');
        const metadata = i18nKey ? { i18nKey } : {};
        const button = createFavoriteButton(
            `${el.dataset.favorite}:${el.id}`,
            el.dataset.favorite,
            () => titleEl.textContent.trim(),
            `${currentPageFile()}#${el.id}`,
            metadata
        );
        button.classList.add('card-favorite');
        el.classList.add('has-favorite');
        titleEl.after(button);
    });
}

/**
 * Mostra notificação temporária
 * @param {string} message - Mensagem a exibir
 * @param {string} type - Tipo: 'success', 'error', 'info'
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.setAttribute('role', type === 'error' ? 'alert' : 'status');
    notification.setAttribute('aria-live', 'polite');

    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

let badgeCounter = 0;

const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
};

/** Caixa "Listas" de um favorito: uma caixa de seleção por lista */
function listPicker(item) {
    const lists = favoritesManager.getLists();
    const details = el('details', 'favorite-lists');
    const inLists = lists.filter((l) => l.itemIds.includes(item.id)).length;
    const summaryText = t('favorites.lists_button', 'Listas');
    details.appendChild(el('summary', '', inLists ? `${summaryText} (${inLists})` : summaryText));
    const fieldset = el('fieldset');
    fieldset.appendChild(el('legend', 'sr-only', `${t('favorites.lists_for', 'Listas de')} ${displayTitle(item)}`));
    lists.forEach((list) => {
        const label = el('label', 'filtro-checkbox');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = list.itemIds.includes(item.id);
        box.addEventListener('change', () => {
            if (box.checked) favoritesManager.addToList(list.id, item.id);
            else favoritesManager.removeFromList(list.id, item.id);
        });
        label.append(box, ' ', el('span', '', list.name));
        fieldset.appendChild(label);
    });
    details.appendChild(fieldset);
    return details;
}

/**
 * Renderiza lista de favoritos agrupada por categoria
 * @param {HTMLElement} container - Elemento onde renderizar
 * @param {string|null} filterType - Só este tipo (opcional)
 * @param {Object} [options]
 * @param {Array} [options.items] - Favoritos a mostrar (por omissão, todos)
 * @param {string} [options.listId] - A mostrar uma lista: o botão passa a "Retirar da lista"
 * @param {Map} [options.availability] - id → 'available' | 'unavailable' | 'unknown'
 * @param {string} [options.emptyTitle] / [options.emptyDescription] - Texto quando não há itens
 */
function renderFavoritesList(container, filterType = null, options = {}) {
    if (!container) return;
    const { listId = null, availability = null } = options;

    let favorites = options.items || favoritesManager.getAllFavorites();
    if (filterType) favorites = favorites.filter((f) => f.type === filterType);

    container.replaceChildren();

    if (favorites.length === 0) {
        const empty = el('div', 'empty-favorites');
        empty.append(
            el('p', '', options.emptyTitle || t('favorites.empty_title', 'Ainda não tem favoritos guardados.')),
            el('p', '', options.emptyDescription || t('favorites.empty_description', 'Toque na estrela de páginas, serviços, eventos, restaurantes, alojamentos e locais do mapa para os guardar aqui.'))
        );
        container.appendChild(empty);
        return;
    }

    const hasLists = favoritesManager.getLists().length > 0;
    const lang = window.i18n?.getCurrentLanguage?.() === 'en' ? 'en-GB' : 'pt-PT';
    const addedOnText = t('favorites.added_on', 'Adicionado em');
    const unavailableText = t('favorites.unavailable_badge', 'Já não está disponível');
    const removeText = listId
        ? t('favorites.remove_from_list', 'Retirar da lista')
        : t('favorites.remove_button', 'Remover');

    for (const category of CATEGORIES) {
        const items = favorites.filter((f) => categoryOf(f.type) === category.key);
        if (items.length === 0) continue;

        const group = el('div', 'favorites-group');
        group.dataset.category = category.key;
        const heading = el('h3', '', `${t(category.label, category.fallback)} `);
        heading.appendChild(el('span', 'count', `(${items.length})`));
        const list = el('ul', 'favorites-list');

        items.forEach((item) => {
            const title = displayTitle(item);
            const li = el('li', 'favorite-item');
            li.dataset.id = item.id;
            const unavailable = availability?.get(item.id) === 'unavailable';
            li.classList.toggle('is-unavailable', unavailable);

            const content = el('div', 'favorite-content');
            const info = el('div', 'favorite-info');
            const link = el('a', 'favorite-title', title);
            link.href = safeHref(item.url);
            const date = new Date(item.addedAt);
            const meta = el('span', 'favorite-date',
                Number.isNaN(date.getTime()) ? '' : `${addedOnText} ${date.toLocaleDateString(lang)}`);
            info.append(link, meta);
            if (unavailable) {
                const badge = el('span', 'favorite-unavailable', unavailableText);
                badge.id = `favorito-indisponivel-${++badgeCounter}`;
                link.setAttribute('aria-describedby', badge.id);
                info.appendChild(badge);
            }
            content.appendChild(info);

            const actions = el('div', 'favorite-actions');
            if (hasLists && !listId) actions.appendChild(listPicker(item));

            const removeBtn = el('button', 'btn-remove-favorite', removeText);
            removeBtn.type = 'button';
            removeBtn.dataset.id = item.id;
            removeBtn.setAttribute('aria-label', `${removeText}: ${title}`);
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const done = listId
                    ? favoritesManager.removeFromList(listId, item.id)
                    : favoritesManager.removeFavorite(item.id);
                if (done) {
                    showNotification(listId
                        ? t('favorites.removed_from_list', 'Retirado da lista')
                        : t('favorites.favorite_removed', 'Favorito removido'), 'info');
                }
            });
            actions.appendChild(removeBtn);

            li.append(content, actions);
            list.appendChild(li);
        });

        group.append(heading, list);
        container.appendChild(group);
    }
}

// Exportar funções globalmente para uso em scripts inline
window.createFavoriteButton = createFavoriteButton;
window.renderFavoritesList = renderFavoritesList;
window.showNotification = showNotification;
window.favoritesManager = favoritesManager;

// Export para testes e para src/ui/favoritos-page.js (o ficheiro já é carregado como type="module")
export {
    FavoritesManager,
    favoritesManager,
    renderFavoritesList,
    createFavoriteButton,
    initDeclarativeFavorites,
    showNotification,
    parseExport,
    sanitizeFavorite,
    categoryOf,
    displayTitle,
    CATEGORIES
};

function init() {
    favoritesManager.updateFavoritesCount();
    initDeclarativeFavorites();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Outra aba mudou os favoritos: recarregar para não os sobrescrever com dados antigos
window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY && e.key !== LISTS_KEY) return;
    favoritesManager.favorites = favoritesManager.loadFavorites();
    favoritesManager.lists = favoritesManager.loadLists();
    favoritesManager.updateFavoritesCount();
    window.dispatchEvent(new CustomEvent('favoritesUpdated', { detail: { count: favoritesManager.favorites.length } }));
});
