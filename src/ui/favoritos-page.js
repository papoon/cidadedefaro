// favoritos-page.js - Página favoritos.html: ver por categoria ou por lista, criar/mudar nome/
// apagar listas, exportar, importar (juntar ou substituir) e avisar dos itens que já não
// estão disponíveis (src/utils/favorites-availability.js).

import { favoritesManager, renderFavoritesList, showNotification, parseExport } from '../utils/favorites.js';
import { checkAvailability } from '../utils/favorites-availability.js';

const $ = (id) => document.getElementById(id);

const t = (key, fallback, vars = {}) => {
    const value = window.i18n?.t?.(key);
    const textValue = typeof value === 'string' ? value : fallback;
    return Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), textValue);
};

const state = {
    view: 'all', // 'all' ou o id de uma lista
    availability: new Map(),
    pendingImport: null // texto do ficheiro escolhido, à espera de juntar/substituir
};

// ---------- Foco: a lista é desenhada de novo a cada alteração ----------

/** Onde está o foco dentro da lista, para o repor depois de desenhar de novo */
function rememberFocus(container) {
    const active = document.activeElement;
    const item = active?.closest?.('.favorite-item');
    const openIds = [...container.querySelectorAll('details[open]')]
        .map((d) => d.closest('.favorite-item')?.dataset.id)
        .filter(Boolean);
    if (!item || !container.contains(item)) return { openIds };
    const controls = [...item.querySelectorAll('a, button, input, summary')];
    return { openIds, id: item.dataset.id, index: controls.indexOf(active) };
}

function restoreFocus(container, saved) {
    saved.openIds.forEach((id) => {
        container.querySelector(`.favorite-item[data-id="${CSS.escape(id)}"] details`)?.setAttribute('open', '');
    });
    if (saved.id === undefined) return;
    const item = container.querySelector(`.favorite-item[data-id="${CSS.escape(saved.id)}"]`);
    if (item) {
        const controls = [...item.querySelectorAll('a, button, input, summary')];
        (controls[saved.index] || controls[0])?.focus();
    } else {
        // O item saiu (removido): foco no título da vista
        $('favorites-view-title').focus();
    }
}

// ---------- Vistas (todos / listas) ----------

function renderViews() {
    const box = $('favorites-views');
    const lists = favoritesManager.getLists();
    if (state.view !== 'all' && !lists.some((l) => l.id === state.view)) state.view = 'all';

    const button = (view, label, count) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'filter-btn';
        b.dataset.view = view;
        b.textContent = `${label} (${count})`;
        const active = state.view === view;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
        b.addEventListener('click', () => {
            state.view = view;
            render();
            box.querySelector(`[data-view="${CSS.escape(view)}"]`)?.focus();
        });
        return b;
    };

    box.replaceChildren(
        button('all', t('favorites.view_all', 'Todos os favoritos'), favoritesManager.getAllFavorites().length),
        ...lists.map((l) => button(l.id, l.name, favoritesManager.getListItems(l.id).length))
    );
}

function renderUnavailableNotice() {
    const ids = unavailableIds();
    const notice = $('unavailable-notice');
    notice.hidden = ids.length === 0;
    if (ids.length === 0) return;
    $('unavailable-text').textContent = ids.length === 1
        ? t('favorites.unavailable_notice_one', '1 item guardado já não está disponível: pode ter fechado ou saído do guia. Está assinalado na lista.')
        : t('favorites.unavailable_notice_other', '{count} itens guardados já não estão disponíveis: podem ter fechado ou saído do guia. Estão assinalados na lista.', { count: ids.length });
}

function unavailableIds() {
    return favoritesManager.getAllFavorites()
        .filter((f) => state.availability.get(f.id) === 'unavailable')
        .map((f) => f.id);
}

function render() {
    const container = $('favorites-container');
    const saved = rememberFocus(container);
    renderViews();

    const list = state.view === 'all' ? null : favoritesManager.getList(state.view);
    $('favorites-view-title').textContent = list ? list.name : t('favorites.view_all', 'Todos os favoritos');
    $('list-manage').hidden = !list;
    if (!list) $('rename-list-form').hidden = true;

    const options = { availability: state.availability };
    if (list) {
        options.listId = list.id;
        options.items = favoritesManager.getListItems(list.id);
        options.emptyTitle = t('favorites.list_empty_title', 'Esta lista está vazia.');
        options.emptyDescription = t('favorites.list_empty_description', 'Em «Todos os favoritos», use o botão Listas de cada item para o pôr aqui.');
    }
    renderFavoritesList(container, null, options);
    renderUnavailableNotice();
    restoreFocus(container, saved);
}

// ---------- Listas ----------

function showFieldError(input, errorEl, show) {
    errorEl.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
}

function setupLists() {
    const form = $('new-list-form');
    const input = $('new-list-name');
    const error = $('new-list-error');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const list = favoritesManager.createList(input.value);
        showFieldError(input, error, !list);
        if (!list) { input.focus(); return; }
        input.value = '';
        state.view = list.id;
        showNotification(t('favorites.list_created', 'Lista criada'), 'success');
        render();
    });
    input.addEventListener('input', () => showFieldError(input, error, false));

    const renameForm = $('rename-list-form');
    const renameInput = $('rename-list-name');
    const renameError = $('rename-list-error');
    $('rename-list').addEventListener('click', () => {
        const list = favoritesManager.getList(state.view);
        if (!list) return;
        renameForm.hidden = false;
        renameInput.value = list.name;
        showFieldError(renameInput, renameError, false);
        renameInput.focus();
        renameInput.select();
    });
    $('rename-cancel').addEventListener('click', () => {
        renameForm.hidden = true;
        $('rename-list').focus();
    });
    renameForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = favoritesManager.renameList(state.view, renameInput.value);
        showFieldError(renameInput, renameError, !ok);
        if (!ok) { renameInput.focus(); return; }
        renameForm.hidden = true;
        showNotification(t('favorites.list_renamed', 'Nome alterado'), 'success');
        render();
        $('favorites-view-title').focus();
    });

    $('delete-list').addEventListener('click', () => {
        const list = favoritesManager.getList(state.view);
        if (!list) return;
        const msg = t('favorites.confirm_delete_list', 'Apagar a lista «{name}»? Os favoritos continuam guardados.', { name: list.name });
        if (!confirm(msg)) return;
        favoritesManager.deleteList(list.id);
        state.view = 'all';
        showNotification(t('favorites.list_deleted', 'Lista apagada'), 'info');
        render();
        $('favorites-view-title').focus();
    });
}

// ---------- Exportar / importar ----------

function setupExportImport() {
    $('export-favorites').addEventListener('click', () => {
        const blob = new Blob([favoritesManager.exportFavorites()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `favoritos-faro-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showNotification(t('favorites.export_success', 'Favoritos exportados com sucesso!'), 'success');
    });

    const fileInput = $('import-file');
    const panel = $('import-panel');
    const closePanel = () => {
        panel.hidden = true;
        state.pendingImport = null;
        fileInput.value = '';
        $('import-favorites').focus();
    };

    $('import-favorites').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        let content = '';
        try { content = await file.text(); } catch (e) { content = ''; }
        // Ler sem aplicar: só depois de escolher juntar ou substituir
        const parsed = parseExport(content);
        if (!parsed || parsed.favorites.length === 0) {
            fileInput.value = '';
            showNotification(t('favorites.import_invalid', 'Este ficheiro não é uma exportação de favoritos válida.'), 'error');
            return;
        }
        state.pendingImport = content;
        $('import-summary').textContent = t('favorites.import_ready',
            'O ficheiro tem {count} favoritos e {lists} listas. Quer juntá-los aos que já tem ou substituir tudo?',
            { count: parsed.favorites.length, lists: parsed.lists.length });
        panel.hidden = false;
        $('import-summary').focus();
    });

    const runImport = (mode) => {
        if (!state.pendingImport) return;
        if (mode === 'replace' && favoritesManager.getAllFavorites().length > 0
            && !confirm(t('favorites.confirm_replace', 'Substituir apaga os favoritos e as listas que tem agora. Continuar?'))) return;
        const result = favoritesManager.importFavorites(state.pendingImport, mode);
        closePanel();
        if (!result) {
            showNotification(t('favorites.import_invalid', 'Este ficheiro não é uma exportação de favoritos válida.'), 'error');
            return;
        }
        let msg = t('favorites.import_done', 'Importados {added} favoritos.', { added: result.added });
        if (result.skipped > 0) msg += ` ${t('favorites.import_skipped', '{skipped} ignorados (repetidos ou inválidos).', { skipped: result.skipped })}`;
        showNotification(msg, 'success');
        state.view = 'all';
        render();
        refreshAvailability();
    };
    $('import-merge').addEventListener('click', () => runImport('merge'));
    $('import-replace').addEventListener('click', () => runImport('replace'));
    $('import-cancel').addEventListener('click', closePanel);

    $('clear-all-favorites').addEventListener('click', () => {
        if (favoritesManager.clearAllFavorites()) render();
    });

    $('remove-unavailable').addEventListener('click', () => {
        unavailableIds().forEach((id) => favoritesManager.removeFavorite(id));
        showNotification(t('favorites.unavailable_removed', 'Itens indisponíveis removidos'), 'info');
        $('favorites-view-title').focus();
    });
}

// ---------- Disponibilidade ----------

async function refreshAvailability() {
    const favorites = favoritesManager.getAllFavorites();
    if (favorites.length === 0) return;
    state.availability = await checkAvailability(favorites);
    render();
}

function init() {
    setupLists();
    setupExportImport();
    render();
    refreshAvailability();
    // As traduções chegam depois da primeira apresentação (modo dinâmico)
    document.addEventListener('i18nLoaded', render);
    window.addEventListener('favoritesUpdated', render);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
