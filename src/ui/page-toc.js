// «Nesta página»: índice das secções de uma página longa. Liga-se com <main data-page-toc> e
// <script type="module" src="src/ui/page-toc.js"> na página. Em ecrãs largos fica fixo na coluna
// da esquerda (main.has-page-toc em style.css) e marca a secção à vista; no telemóvel é um bloco
// recolhido logo a seguir ao título. Entra cada `main > section` (fora o .hero) com um h2/h3 no
// início e um id (o da secção ou, sem ele, o do título): ids fixos no HTML, não gerados a partir
// do texto, para as ligações servirem nas duas línguas. Só createElement/textContent.

const WIDE = '(min-width: 900px)';
const MIN_ENTRIES = 3;

function t(key, fallback) {
    return window.i18n?.t?.(key) || fallback;
}

function headingText(heading) {
    return heading.textContent.trim().replace(/\s+/g, ' ');
}

/** Secções que entram no índice: [{ id, section, heading }]. */
export function tocEntries(main) {
    return [...main.children]
        .filter((el) => el.tagName === 'SECTION' && !el.matches('.hero, .page-header'))
        .map((section) => {
            const heading = section.querySelector(':scope > :is(h2, h3):first-child');
            const id = section.id || heading?.id;
            return heading && id ? { id, section, heading } : null;
        })
        .filter(Boolean);
}

/** Índice da secção à vista: a última cujo topo já passou a linha (px a partir do topo do ecrã). */
export function currentIndex(tops, line) {
    let current = -1;
    tops.forEach((top, i) => {
        if (top <= line) current = i;
    });
    return current;
}

/** Cria o <nav> do índice; null se a página tiver menos de MIN_ENTRIES secções. */
export function buildToc(entries) {
    if (entries.length < MIN_ENTRIES) return null;
    const nav = document.createElement('nav');
    nav.className = 'page-toc';
    nav.setAttribute('aria-labelledby', 'page-toc-title');

    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.id = 'page-toc-title';
    summary.textContent = t('ui.on_this_page', 'Nesta página');

    const list = document.createElement('ol');
    entries.forEach(({ id, heading }) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${id}`;
        a.textContent = headingText(heading);
        li.appendChild(a);
        list.appendChild(li);
    });

    details.append(summary, list);
    nav.appendChild(details);
    return nav;
}

export function initPageToc(main = document.querySelector('main[data-page-toc]')) {
    if (!main || main.querySelector(':scope > .page-toc')) return null;
    const entries = tocEntries(main);
    const nav = buildToc(entries);
    if (!nav) return null;

    const hero = main.querySelector(':scope > :is(.hero, .page-header)');
    if (hero) hero.after(nav);
    else main.prepend(nav);
    main.classList.add('has-page-toc');
    // Na grelha larga o índice ocupa a coluna da esquerda ao lado de tudo o que vem depois dele
    let after = 0;
    for (let el = nav.nextElementSibling; el; el = el.nextElementSibling) after++;
    nav.style.setProperty('--toc-span', String(Math.max(after, 1)));

    const details = nav.querySelector('details');
    const summary = nav.querySelector('summary');
    const links = [...nav.querySelectorAll('a')];

    // Aberto em ecrãs largos (é a coluna da esquerda); recolhido no telemóvel
    const wide = window.matchMedia?.(WIDE);
    details.open = !!wide?.matches;
    wide?.addEventListener?.('change', (e) => { details.open = e.matches; });

    // Marca a secção à vista (aria-current="location")
    let shown = -2;
    const update = () => {
        const i = currentIndex(entries.map((e) => e.section.getBoundingClientRect().top), window.innerHeight * 0.3);
        if (i === shown) return;
        shown = i;
        links.forEach((a, k) => {
            if (k === i) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
        });
    };
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            ticking = false;
            update();
        });
    }, { passive: true });
    update();

    // No telemóvel, escolher uma secção fecha o bloco (o destino fica à vista)
    links.forEach((a) => a.addEventListener('click', () => {
        if (!wide?.matches) details.open = false;
    }));

    // Textos na língua da página: os títulos já vêm traduzidos quando o i18n avisa
    const relabel = () => {
        summary.textContent = t('ui.on_this_page', 'Nesta página');
        entries.forEach(({ heading }, k) => { links[k].textContent = headingText(heading); });
    };
    document.addEventListener('i18nLoaded', relabel);
    document.addEventListener('languageChanged', relabel);

    return nav;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initPageToc());
} else {
    initPageToc();
}
