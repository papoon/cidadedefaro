import L from '../vendor/leaflet.js';
import { urlLocal } from '../utils/map-link.js';

// mapa.js — mapa interativo de Faro: serviços à volta do centro (sem pedir localização) ou da
// pessoa ("perto de mim": posição ao vivo, lista por distância, seta-bússola até ao destino),
// pesquisa, ficha de cada local (contactos, acessibilidade, horário, favorito) e camadas
// temáticas. Dados: OpenStreetMap via Overpass.

// Coordenadas de Faro, Portugal
const FARO_COORDENADAS = {
    lat: 37.0194,
    lng: -7.9322
};

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
// Configurações de timeout para requisições
const FETCH_TIMEOUT_MS = 40000; // 40 segundos: o servidor público pode ter fila longa
// Deriva o timeout do Overpass a partir do timeout de fetch (em segundos), com uma margem
// de 5s para que o servidor possa responder com o seu próprio timeout antes do cliente abortar
const OVERPASS_TIMEOUT_S = Math.max(5, Math.floor(FETCH_TIMEOUT_MS / 1000) - 5);

const RAIO_PERTO_M = 1500;        // raio da pesquisa "perto de mim"
const NOVA_PESQUISA_M = 500;      // pesquisa de novo quando a pessoa se afasta isto do último ponto
const MAX_LISTA = 20;             // locais na lista "Mais perto"
const CHEGADA_M = 25;             // abaixo disto, "Chegou"

// ---------- Categorias "perto de mim" ----------
// filtros: seletores Overpass QL (["k"="v"] ou ["k"~"^(a|b)$"]), também usados para classificar
// cada resultado no cliente (classificarElemento). padrao: visível sem a pessoa escolher.
export const SERVICOS_PERTO = {
    farmacias: {
        icon: 'i-pill', color: 'var(--ok)', nome: 'Farmácia', padrao: true,
        filtros: ['["amenity"="pharmacy"]']
    },
    hospitais: {
        icon: 'i-health', color: 'var(--danger)', nome: 'Hospital', padrao: true,
        filtros: ['["amenity"="hospital"]']
    },
    multibancos: {
        icon: 'i-landmark', color: 'var(--ria)', nome: 'Multibanco', padrao: true,
        filtros: ['["amenity"="atm"]']
    },
    bancos: {
        icon: 'i-landmark', color: 'var(--ria-deep)', nome: 'Banco', padrao: false,
        filtros: ['["amenity"="bank"]']
    },
    supermercados: {
        icon: 'i-basket', color: 'var(--warn)', nome: 'Supermercado', padrao: true,
        filtros: ['["shop"="supermarket"]']
    },
    mercearias: {
        icon: 'i-basket', color: 'var(--terra)', nome: 'Mercearia', padrao: false,
        filtros: ['["shop"~"^(convenience|greengrocer|grocery)$"]']
    },
    jardins: {
        icon: 'i-leaf', color: 'var(--ok)', nome: 'Jardim', padrao: false,
        // jardins sem nome no OSM são quase sempre quintais privados
        filtros: ['["leisure"="park"]', '["leisure"="garden"]["name"]', '["leisure"="garden"]["access"~"^(yes|public)$"]']
    },
    parques_infantis: {
        icon: 'i-sun', color: 'var(--warn)', nome: 'Parque infantil', padrao: false,
        filtros: ['["leisure"="playground"]']
    },
    agua: {
        icon: 'i-droplet', color: 'var(--ria)', nome: 'Água / chafariz', padrao: false,
        filtros: ['["amenity"~"^(drinking_water|fountain)$"]']
    },
    wc: {
        icon: 'i-users', color: 'var(--ria-deep)', nome: 'Casa de banho', padrao: false,
        filtros: ['["amenity"="toilets"]']
    },
    correios: {
        icon: 'i-mail', color: 'var(--danger)', nome: 'Correios', padrao: false,
        filtros: ['["amenity"="post_office"]']
    },
    paragens: {
        icon: 'i-bus', color: 'var(--ink-2)', nome: 'Paragem de autocarro', padrao: false,
        filtros: ['["highway"="bus_stop"]']
    }
};

/**
 * Coordenada arredondada a 3 casas decimais (~100 m). É o que segue para o Overpass: a posição exata
 * da pessoa nunca sai do navegador (as distâncias são calculadas aqui) - ver a política de privacidade.
 */
export function aproximarCoordenada(v) {
    return Number(Number(v).toFixed(3));
}

/** Query Overpass QL com todas as categorias pedidas à volta de um ponto (aproximado, ver acima). */
export function construirQueryPerto(lat, lng, raio = RAIO_PERTO_M, ids = Object.keys(SERVICOS_PERTO), timeoutS = OVERPASS_TIMEOUT_S) {
    const area = `(around:${raio},${aproximarCoordenada(lat)},${aproximarCoordenada(lng)})`;
    const partes = ids
        .flatMap((id) => {
            if (!SERVICOS_PERTO[id]) throw new Error(`Categoria desconhecida: ${id}`);
            return SERVICOS_PERTO[id].filtros;
        })
        .map((f) => `nwr${f}${area};`)
        .join('\n            ');
    return `[out:json][timeout:${timeoutS}];
        (
            ${partes}
        );
        out center tags;`;
}

/** true se as tags cumprem todas as condições de um seletor ["k"="v"]["k2"~"re"]["k3"] (k3: existe). */
export function correspondeFiltro(filtro, tags = {}) {
    const condicoes = [...filtro.matchAll(/\["([^"]+)"(?:(=|~)"([^"]+)")?\]/g)];
    if (condicoes.length === 0) return false;
    return condicoes.every(([, chave, op, valor]) => {
        const v = tags[chave];
        if (v === undefined) return false;
        if (!op) return true;
        return op === '=' ? v === valor : new RegExp(valor).test(v);
    });
}

/** Categoria (id de SERVICOS_PERTO) de um elemento OSM, ou null. */
export function classificarElemento(tags = {}) {
    // Jardins, casas de banho, etc. privados não servem a quem passa
    if (/^(private|no)$/.test(tags.access || '')) return null;
    for (const [id, cfg] of Object.entries(SERVICOS_PERTO)) {
        if (cfg.filtros.some((f) => correspondeFiltro(f, tags))) return id;
    }
    return null;
}

// ---------- Geometria (funções puras) ----------
const RAIO_TERRA_M = 6371000;
const rad = (g) => (g * Math.PI) / 180;
const graus = (r) => (r * 180) / Math.PI;

/** Normaliza um ângulo para [0, 360). */
export function normalizarAngulo(a) {
    return ((a % 360) + 360) % 360;
}

/** Distância em metros entre dois pontos {lat, lng} (haversine). */
export function distanciaMetros(a, b) {
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * RAIO_TERRA_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Rumo inicial de a para b, em graus a partir do norte, sentido horário [0, 360). */
export function rumo(a, b) {
    const φ1 = rad(a.lat);
    const φ2 = rad(b.lat);
    const Δλ = rad(b.lng - a.lng);
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    return normalizarAngulo(graus(Math.atan2(y, x)));
}

const PONTOS_CARDEAIS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** Ponto cardeal (8 setores) de um rumo: 'N', 'NE', … (sufixo das chaves map.dir_*). */
export function pontoCardeal(g) {
    return PONTOS_CARDEAIS[Math.round(normalizarAngulo(g) / 45) % 8];
}

/** "35 m", "180 m", "1,2 km" (pt) / "1.2 km" (en). */
export function formatarDistancia(m, lang = 'pt') {
    if (!Number.isFinite(m)) return '';
    if (m < 1000) {
        const passo = m < 100 ? 5 : 10;
        return `${Math.max(passo, Math.round(m / passo) * passo)} m`;
    }
    const km = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'pt-PT', { maximumFractionDigits: 1 }).format(m / 1000);
    return `${km} km`;
}

/**
 * Ângulo da seta no ecrã: rumo até ao destino menos a direção para onde o topo do ecrã aponta.
 * heading null (sem bússola) → seta relativa ao norte (topo do ecrã = norte).
 * orientacaoEcra: screen.orientation.angle (0, 90, 180, 270).
 */
export function anguloSeta(rumoDestino, heading, orientacaoEcra = 0) {
    if (heading === null || heading === undefined || Number.isNaN(heading)) return normalizarAngulo(rumoDestino);
    return normalizarAngulo(rumoDestino - (heading + orientacaoEcra));
}

/** Próximo ângulo acumulado para a transição CSS rodar pelo caminho mais curto (350° → 10° = +20°). */
export function rodarSuave(anterior, novo) {
    const delta = normalizarAngulo(novo - anterior + 180) - 180;
    return anterior + delta;
}

/** Heading (graus a partir do norte) de um evento deviceorientation, ou null se não for absoluto. */
export function headingDeEvento(e) {
    if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
        return normalizarAngulo(e.webkitCompassHeading); // iOS
    }
    if (e.absolute && typeof e.alpha === 'number') return normalizarAngulo(360 - e.alpha); // Android
    return null;
}

/** Link "Como chegar" a pé para a app de mapas do dispositivo. */
export function linkNavegacao(lat, lng, userAgent = '') {
    const la = Number(lat);
    const lo = Number(lng);
    if (/iPad|iPhone|iPod/.test(userAgent)) return `https://maps.apple.com/?daddr=${la},${lo}&dirflg=w`;
    if (/Android/.test(userAgent)) return `geo:${la},${lo}?q=${la},${lo}`;
    return `https://www.google.com/maps/dir/?api=1&destination=${la},${lo}&travelmode=walking`;
}

// ---------- Overpass ----------
// O servidor público responde 429/502/503/504 quando está cheio: tentar de novo com espera crescente.
const ESTADOS_REPETIR = new Set([429, 502, 503, 504]);
export const ESPERAS_REPETIR_MS = [2000, 5000];
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** POST de uma query Overpass QL; devolve o JSON. Repete em sobrecarga do servidor. */
export async function pedirOverpass(query, esperas = ESPERAS_REPETIR_MS) {
    for (let tentativa = 0; ; tentativa++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        let resposta;
        try {
            resposta = await fetch(OVERPASS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
                body: 'data=' + encodeURIComponent(query),
                signal: controller.signal
            });
            if (resposta.ok) return await resposta.json();
        } finally {
            clearTimeout(timeoutId);
        }
        if (!ESTADOS_REPETIR.has(resposta.status) || tentativa >= esperas.length) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }
        await esperar(esperas[tentativa]);
    }
}

// ---------- Ficha do local (funções puras) ----------
/** "Rua X, 12, 8000-123 Faro" a partir das tags addr:* do OSM ('' se não houver). */
export function formatarMorada(tags = {}) {
    if (tags['addr:full']) return String(tags['addr:full']);
    const rua = tags['addr:street']
        ? [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', ')
        : (tags['addr:place'] || '');
    const localidade = [tags['addr:postcode'], tags['addr:city']].filter(Boolean).join(' ');
    return [rua, localidade].filter(Boolean).join(', ');
}

/** URL http(s) a partir de um valor do OSM ("www.x.pt", "https://x.pt"), ou null. */
function urlSegura(valor) {
    const s = String(valor || '').split(';')[0].trim();
    if (!s) return null;
    try {
        const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`);
        return u.protocol === 'http:' || u.protocol === 'https:' ? u : null;
    } catch {
        return null;
    }
}

/** Telefones, site e email de um elemento OSM, já com href seguros. */
export function contactosDe(tags = {}) {
    const telefones = String(tags.phone || tags['contact:phone'] || '')
        .split(';')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((texto) => ({ texto, href: `tel:${texto.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')}` }))
        .filter((p) => /^tel:\+?\d{3,}$/.test(p.href));
    const url = urlSegura(tags.website || tags['contact:website']);
    const site = url ? { href: url.href, texto: url.hostname.replace(/^www\./, '') } : null;
    const mail = String(tags.email || tags['contact:email'] || '').split(';')[0].trim();
    // Sem ?, & nem %: um email do OSM não pode acrescentar campos ao mailto: (ex.: ?bcc=…&body=…)
    const email = /^[^\s@<>"?&%]+@[^\s@<>"?&%]+\.[^\s@<>"?&%]+$/.test(mail) ? { href: `mailto:${mail}`, texto: mail } : null;
    return { telefones, site, email };
}

/** Acesso em cadeira de rodas (tag wheelchair): 'yes' | 'limited' | 'no' | null (sem dados). */
export function acessibilidadeDe(tags = {}) {
    const v = tags.wheelchair;
    if (v === 'yes' || v === 'designated') return 'yes';
    if (v === 'limited') return 'limited';
    if (v === 'no') return 'no';
    return null;
}

// Abreviaturas do formato opening_hours do OSM (https://wiki.openstreetmap.org/wiki/Key:opening_hours)
const CODIGOS_HORARIO = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su', 'PH', 'SH', 'off', 'closed', 'open'];
export const HORARIO_PT = {
    Mo: 'Seg', Tu: 'Ter', We: 'Qua', Th: 'Qui', Fr: 'Sex', Sa: 'Sáb', Su: 'Dom',
    PH: 'feriados', SH: 'férias escolares', off: 'fechado', closed: 'fechado', open: 'aberto',
    '24_7': 'Aberto todos os dias, 24 horas'
};
const RE_HORARIO = new RegExp(`\\b(${CODIGOS_HORARIO.join('|')})\\b`, 'g');

/**
 * opening_hours do OSM em linhas legíveis: "Mo-Fr 09:00-19:00; Sa off" →
 * ["Seg–Sex 09:00–19:00", "Sáb fechado"]. nomes: tradução de cada código (HORARIO_PT por omissão).
 */
export function formatarHorario(valor, nomes = HORARIO_PT) {
    const s = String(valor || '').trim();
    if (!s) return [];
    if (s === '24/7') return [nomes['24_7']];
    return s
        .split(/\s*(?:;|\|\|)\s*/)
        .filter(Boolean)
        .map((parte) => parte.replace(RE_HORARIO, (c) => nomes[c] || c).replace(/(\S)-(\S)/g, '$1–$2'));
}

// ---------- Pesquisa no mapa ----------
function normalizar(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Palavras de uma pesquisa, sem acentos nem maiúsculas. */
export function termosPesquisa(q) {
    return normalizar(q).split(/\s+/).filter(Boolean);
}

/** true se o texto contém todas as palavras (ignora acentos e maiúsculas). */
export function correspondeTermos(texto, termos) {
    const n = normalizar(texto);
    return termos.every((p) => n.includes(p));
}

// ---------- Ligação direta a um local (favoritos) ----------
// urlLocal (ligação mapa.html?local=…) vive em src/utils/map-link.js, partilhada com o planeador
export { urlLocal };

/** Local pedido no URL (o inverso de urlLocal), ou null se as coordenadas não forem válidas. */
export function localDoUrl(search) {
    const p = new URLSearchParams(search || '');
    const m = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(p.get('local') || '');
    if (!m) return null;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    const id = p.get('id') || '';
    const cat = p.get('cat') || '';
    return {
        lat,
        lng,
        nome: (p.get('nome') || '').slice(0, 120),
        id: /^(node|way|relation)\/\d+$/.test(id) ? id : null,
        tipo: Object.hasOwn(SERVICOS_PERTO, cat) || Object.hasOwn(CAMADAS, cat) ? cat : null
    };
}

// ---------- i18n ----------
function t(chave, fallback) {
    return (window.i18n && window.i18n.t(chave)) || fallback;
}
function fmt(texto, vars = {}) {
    return texto.replace(/\{(\w+)\}/g, (_, k) => (Object.hasOwn(vars, k) ? vars[k] : ''));
}
function lingua() {
    return (document.documentElement.lang || 'pt').slice(0, 2);
}
function configDe(tipo) {
    return SERVICOS_PERTO[tipo] || CAMADAS[tipo] || null;
}
function nomeCategoria(id) {
    return t(`map.cat_${id}`, configDe(id)?.nome || id);
}
const DIRECOES_PT = { N: 'norte', NE: 'nordeste', E: 'este', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' };
function nomeDirecao(g) {
    const p = pontoCardeal(g);
    return t(`map.dir_${p}`, DIRECOES_PT[p]);
}
function nomesHorario() {
    return Object.fromEntries(Object.entries(HORARIO_PT).map(([k, v]) => [k, t(`map.oh_${k}`, v)]));
}

// ---------- Estado ----------
let mapa = null;
let mapaInicializado = false;
let grupoMarcadoresServicos = null;

let watchId = null;
let pausadoPorVisibilidade = false;
let posicaoAtual = null;          // {lat, lng, accuracy, heading, speed}
let primeiraPosicao = true;
let marcadorUsuario = null;
let circuloPrecisao = null;
let ultimoPontoPesquisa = null;   // centro da última pesquisa com sucesso
let ultimaTentativaGps = null;    // posição da última pesquisa à volta da pessoa (com ou sem sucesso)
let pesquisaEmCurso = false;
let locais = [];                  // serviços: [{id, tipo, origem, nome, lat, lng, tags, marcador}]
// De onde se medem as distâncias: {tipo:'gps'} (posição ao vivo) ou {tipo:'faro'|'zona'|'local', lat, lng, nome}
let referencia = null;
let localDoLink = null;           // local pedido em ?local= (ex.: aberto a partir dos favoritos)

let destino = null;               // {nome, lat, lng}
let linhaDestino = null;
let chegadaAnunciada = false;
let headingBussola = null;
let bussolaAtiva = false;
let anguloAtualSeta = 0;

// Função para criar ícone personalizado
// iconId = sprite id (src/partials/icons.html); cor = CSS colour/token
function criarIconePersonalizado(iconId, cor) {
    return L.divIcon({
        html: `<span class="map-pin" style="--pin: ${cor}"><svg class="icon" aria-hidden="true"><use href="#${iconId}"></use></svg></span>`,
        className: 'map-pin-wrap',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
}

function criarSvgIcone(iconId) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(svgNS, 'use');
    use.setAttribute('href', `#${iconId}`);
    svg.appendChild(use);
    return svg;
}

function el(id) {
    return document.getElementById(id);
}

function criar(tag, className, texto) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (texto !== undefined) n.textContent = texto;
    return n;
}

function definirEstado(texto) {
    const s = el('perto-status');
    if (s) s.textContent = texto;
}

function mostrarErroMapa(texto) {
    const e = el('mapa-erro');
    if (!e) return;
    e.textContent = texto;
    e.hidden = !texto;
}

// Função para inicializar mapa
function inicializarMapa() {
    // Previne inicialização duplicada
    if (mapaInicializado) {
        return;
    }

    // Verifica se o elemento do mapa existe
    const mapaElemento = el('mapa');
    if (!mapaElemento) {
        console.error('Elemento do mapa não encontrado');
        return;
    }

    try {
        // Cria o mapa centrado em Faro
        mapa = L.map('mapa').setView([FARO_COORDENADAS.lat, FARO_COORDENADAS.lng], 15);

        // Adiciona camada de tiles do OpenStreetMap
        const base = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 10
        }).addTo(mapa);
        vigiarMapaBase(base);

        // Marcador principal em Faro (popup construído quando abre, já com as traduções carregadas)
        L.marker([FARO_COORDENADAS.lat, FARO_COORDENADAS.lng], { title: 'Faro', alt: 'Faro' }).addTo(mapa).bindPopup(() => {
            const div = document.createElement('div');
            div.style.textAlign = 'center';
            const strong = document.createElement('strong');
            strong.textContent = 'Faro';
            const sub = document.createElement('em');
            sub.textContent = t('map.welcome_text', 'Capital do Algarve. Bem-vindo a Faro!');
            div.append(strong, document.createElement('br'), sub);
            return div;
        });

        // Inicializa grupo de marcadores de serviços
        grupoMarcadoresServicos = L.layerGroup().addTo(mapa);

        mapaInicializado = true;
    } catch (erro) {
        console.error('Erro ao inicializar o mapa:', erro);
        mostrarErroMapa(t('map.load_error', 'Não foi possível mostrar o mapa. Recarregue a página ou tente mais tarde.'));
        ['mapa', 'servicos-controls', 'mapa-pesquisa', 'camadas-tematicas'].forEach((id) => {
            const e = el(id);
            if (e) e.hidden = true;
        });
        return;
    }

    configurarControlesServicos();
    configurarPesquisa();
    configurarDestino();
    configurarCamadas();

    // Os serviços aparecem sem pedir a localização: à volta do local da ligação, ou do centro de Faro
    const pedido = localDoUrl(window.location.search);
    if (pedido) {
        mostrarLocalDoLink(pedido);
        pesquisarPerto(pedido, 'local', pedido.nome);
    } else {
        pesquisarPerto(FARO_COORDENADAS, 'faro');
    }
}

// Avisa quando o mapa de fundo não carrega (sem rede, servidor de tiles em baixo)
function vigiarMapaBase(base) {
    if (typeof base.on !== 'function') return;
    const SEM_TILES = () => t('map.tiles_error', 'Parte do mapa de fundo não carregou. Verifique a ligação à internet: os locais continuam na lista abaixo do mapa.');
    let falhas = 0;
    base.on('loading', () => { falhas = 0; });
    base.on('tileerror', () => { falhas++; });
    // 'load' chega quando todos os tiles visíveis terminaram, com ou sem erro
    base.on('load', () => mostrarErroMapa(falhas > 0 ? SEM_TILES() : ''));
    const semRede = () => mostrarErroMapa(t('map.offline', 'Está sem ligação à internet. O mapa e os locais podem não carregar ou não estar atualizados.'));
    window.addEventListener('offline', semRede);
    window.addEventListener('online', () => mostrarErroMapa(''));
    if (navigator.onLine === false) semRede();
}

// ---------- Referência para distâncias ----------
/** Ponto de onde se medem as distâncias: a pessoa (se partilhou a localização) ou o centro da última pesquisa. */
function pontoReferencia() {
    if (referencia?.tipo === 'gps' && posicaoAtual) return { ...posicaoAtual, tipo: 'gps' };
    if (referencia && referencia.tipo !== 'gps') return referencia;
    if (posicaoAtual) return { ...posicaoAtual, tipo: 'gps' };
    return { ...FARO_COORDENADAS, tipo: 'faro' };
}

function nomeReferencia(ref) {
    // O nome pode vir do URL (?nome=): entre aspas, para não se ler como texto do próprio site
    if (!ref.nome) return t('map.saved_place', 'o local guardado');
    return fmt(t('map.place_name_quoted', '«{nome}»'), { nome: ref.nome });
}

function textoDistancia(d, ref) {
    const dist = formatarDistancia(d, lingua());
    switch (ref.tipo) {
        case 'gps': return fmt(t('map.distance_from_you', 'A {dist} de si'), { dist });
        case 'faro': return fmt(t('map.distance_from_centre', 'A {dist} do centro de Faro'), { dist });
        case 'local': return fmt(t('map.distance_from_place', 'A {dist} de {nome}'), { dist, nome: nomeReferencia(ref) });
        default: return fmt(t('map.distance_from_area', 'A {dist} do centro da zona pesquisada'), { dist });
    }
}

function tituloLista(ref) {
    switch (ref.tipo) {
        case 'gps': return t('map.nearest_title', 'Mais perto de si');
        case 'faro': return t('map.nearest_title_centre', 'Perto do centro de Faro');
        case 'local': return fmt(t('map.nearest_title_place', 'Perto de {nome}'), { nome: nomeReferencia(ref) });
        default: return t('map.nearest_title_area', 'Perto da zona pesquisada');
    }
}

// ---------- "Perto de mim": posição ao vivo ----------
function configurarControlesServicos() {
    el('btn-localizacao')?.addEventListener('click', () => {
        if (watchId === null) iniciarSeguimento();
    });
    el('btn-parar')?.addEventListener('click', () => pararSeguimento());
    el('btn-atualizar')?.addEventListener('click', () => {
        if (watchId !== null && posicaoAtual) {
            pesquisarPerto(posicaoAtual, 'gps');
        } else {
            const c = mapa.getCenter?.() || FARO_COORDENADAS;
            pesquisarPerto({ lat: c.lat, lng: c.lng }, 'zona');
        }
    });

    Object.keys(SERVICOS_PERTO).forEach((id) => {
        el(`filtro-${id}`)?.addEventListener('change', () => {
            atualizarVisiveis();
            atualizarLista();
        });
    });

    // Poupar bateria: parar o GPS com a página escondida e retomar ao voltar
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && watchId !== null) {
            pararSeguimento({ silencioso: true });
            pausadoPorVisibilidade = true;
        } else if (!document.hidden && pausadoPorVisibilidade) {
            pausadoPorVisibilidade = false;
            iniciarSeguimento();
        }
    });
}

function atualizarBotoes(aSeguir) {
    const btn = el('btn-localizacao');
    if (btn) {
        btn.disabled = aSeguir;
        btn.textContent = aSeguir
            ? t('map.tracking', 'A seguir a sua posição')
            : (posicaoAtual ? t('map.resume', 'Retomar localização') : t('map.search_nearby', 'Serviços perto de mim'));
    }
    const parar = el('btn-parar');
    if (parar) parar.hidden = !aSeguir;
    const atualizar = el('btn-atualizar');
    if (atualizar) {
        atualizar.textContent = aSeguir
            ? t('map.refresh', 'Atualizar resultados')
            : t('map.search_here', 'Procurar nesta zona');
    }
}

function iniciarSeguimento() {
    if (!navigator.geolocation) {
        definirEstado(t('map.geo_unsupported', 'O seu navegador não permite obter a localização.'));
        return;
    }
    definirEstado(t('map.locating', 'A obter localização…'));
    atualizarBotoes(true);
    watchId = navigator.geolocation.watchPosition(aoReceberPosicao, aoFalharPosicao, {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 5000
    });
}

function pararSeguimento({ silencioso = false } = {}) {
    if (watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
    watchId = null;
    atualizarBotoes(false);
    if (!silencioso) definirEstado(t('map.stopped', 'Localização parada.'));
}

function precisaPesquisaGps() {
    return !ultimaTentativaGps || distanciaMetros(ultimaTentativaGps, posicaoAtual) > NOVA_PESQUISA_M;
}

function aoReceberPosicao(posicao) {
    // Coordenadas não são registadas nem guardadas (privacidade).
    const { latitude, longitude, accuracy, heading, speed } = posicao.coords;
    posicaoAtual = { lat: latitude, lng: longitude, accuracy, heading, speed };
    referencia = { tipo: 'gps' };
    const latlng = [latitude, longitude];

    if (!marcadorUsuario) {
        marcadorUsuario = L.marker(latlng, {
            icon: L.divIcon({
                html: '<span class="map-pin-user"></span>',
                className: 'user-location-icon',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            }),
            zIndexOffset: 1000,
            title: t('map.you_are_here', 'Está aqui')
        }).addTo(mapa);
        marcadorUsuario.bindPopup(() => t('map.you_are_here', 'Está aqui'));
        circuloPrecisao = L.circle(latlng, {
            radius: accuracy || 0,
            className: 'map-accuracy',
            weight: 1,
            fillOpacity: 0.08,
            interactive: false
        }).addTo(mapa);
    } else {
        marcadorUsuario.setLatLng(latlng);
        circuloPrecisao.setLatLng(latlng);
        circuloPrecisao.setRadius(accuracy || 0);
    }

    if (primeiraPosicao) {
        primeiraPosicao = false;
        mapa.setView(latlng, 16);
    }

    // Uma pesquisa em curso (ex.: a do centro de Faro) volta a chamar esta ao terminar
    if (!pesquisaEmCurso && precisaPesquisaGps()) {
        pesquisarPerto(posicaoAtual, 'gps');
    }

    atualizarLista();
    atualizarDestino();
}

function aoFalharPosicao(erro) {
    let mensagem = t('map.geo_unavailable', 'Localização indisponível de momento.');
    if (erro.code === 1) mensagem = t('map.geo_denied', 'Permissão de localização negada. Ative-a nas definições do navegador para ver o que está perto.');
    else if (erro.code === 3) mensagem = t('map.geo_timeout', 'A localização demorou demasiado. Tente novamente.');
    definirEstado(mensagem);
    // Sem permissão ou ainda sem nenhuma posição: parar; caso contrário o watch continua a tentar
    if (erro.code === 1 || !posicaoAtual) pararSeguimento({ silencioso: true });
}

/**
 * Pede os serviços à volta de um ponto. tipo: 'gps' (a pessoa), 'faro' (centro, ao abrir),
 * 'zona' (centro do mapa, «Procurar nesta zona») ou 'local' (ligação ?local=).
 */
async function pesquisarPerto(ponto, tipo = 'gps', nome = '') {
    if (pesquisaEmCurso) return;
    pesquisaEmCurso = true;
    const centro = { lat: Number(ponto.lat), lng: Number(ponto.lng) };
    if (tipo === 'gps') ultimaTentativaGps = centro;
    definirEstado(tipo === 'gps'
        ? t('map.searching', 'A procurar locais perto de si…')
        : t('map.searching_area', 'A procurar locais nesta zona…'));
    try {
        const dados = await pedirOverpass(construirQueryPerto(centro.lat, centro.lng));

        grupoMarcadoresServicos.clearLayers();
        locais = [];
        const vistos = new Set();
        (dados.elements || []).forEach((elemento) => {
            const lat = elemento.lat ?? elemento.center?.lat;
            const lng = elemento.lon ?? elemento.center?.lon;
            const tags = elemento.tags || {};
            const tipoLocal = classificarElemento(tags);
            const chave = `${elemento.type}/${elemento.id}`;
            if (lat == null || lng == null || !tipoLocal || vistos.has(chave)) return;
            vistos.add(chave);
            const config = SERVICOS_PERTO[tipoLocal];
            const local = { id: chave, tipo: tipoLocal, origem: 'servico', nome: tags.name || '', lat, lng, tags };
            // title: nome do marcador para o teclado e os leitores de ecrã (cada marcador é um botão)
            const marcador = L.marker([lat, lng], { icon: criarIconePersonalizado(config.icon, config.color), title: tituloLocal(local) });
            marcador.options.serviceTipo = tipoLocal;
            // Ficha construída ao abrir: distância e favorito sempre atuais
            marcador.bindPopup(() => criarFicha(local));
            marcador.addTo(grupoMarcadoresServicos);
            local.marcador = marcador;
            locais.push(local);
        });
        ultimoPontoPesquisa = centro;
        // Com a localização ligada, as distâncias continuam a contar a partir da pessoa
        if (tipo !== 'gps' && watchId === null) referencia = { ...centro, tipo, nome };
        const vars = { n: locais.length, raio: formatarDistancia(RAIO_PERTO_M, lingua()) };
        definirEstado(fmt({
            gps: t('map.found', '{n} locais encontrados num raio de {raio}.'),
            faro: t('map.found_centre', '{n} locais num raio de {raio} do centro de Faro. Toque em «Serviços perto de mim» para ver os que estão à sua volta.')
        }[tipo] || t('map.found_area', '{n} locais encontrados num raio de {raio} desta zona.'), vars));
        atualizarVisiveis();
        atualizarLista();
        resolverLocalDoLink();
    } catch (erro) {
        console.error('Erro ao buscar serviços:', erro);
        definirEstado(tipo === 'gps'
            ? t('map.search_error', 'Não foi possível carregar os locais perto de si. Verifique a ligação e tente novamente.')
            : t('map.search_error_area', 'Não foi possível carregar os locais desta zona. Verifique a ligação e toque em «Procurar nesta zona».'));
    } finally {
        pesquisaEmCurso = false;
    }
    // A localização chegou enquanto se pesquisava outra zona: pesquisar agora à volta da pessoa
    if (tipo !== 'gps' && watchId !== null && posicaoAtual && precisaPesquisaGps()) {
        pesquisarPerto(posicaoAtual, 'gps');
    }
}

function categoriasVisiveis() {
    return new Set(Object.keys(SERVICOS_PERTO).filter((id) => el(`filtro-${id}`)?.checked));
}

function termosAtuais() {
    return termosPesquisa(el('pesquisa-locais')?.value || '');
}

/** Locais das camadas temáticas ligadas. */
function locaisCamadasAtivas() {
    return Object.keys(CAMADAS)
        .filter((id) => el(`camada-${id}`)?.checked && locaisCamadas[id])
        .flatMap((id) => locaisCamadas[id]);
}

function textoPesquisavel(local) {
    const tags = local.tags || {};
    return [local.nome, local.tipo && nomeCategoria(local.tipo), tags['addr:street'], tags['addr:city'], tags.brand, tags.operator]
        .filter(Boolean)
        .join(' ');
}

/**
 * Com pesquisa: todos os locais carregados que correspondem (mesmo de categorias desmarcadas).
 * Sem pesquisa: serviços das categorias escolhidas e locais das camadas ligadas.
 */
function deveMostrar(local, categorias, termos) {
    if (termos.length) return correspondeTermos(textoPesquisavel(local), termos);
    return local.origem === 'camada' || categorias.has(local.tipo);
}

function mostrarNoGrupo(grupo, marcador, mostrar) {
    if (!grupo || !marcador) return;
    if (mostrar && !grupo.hasLayer(marcador)) grupo.addLayer(marcador);
    if (!mostrar && grupo.hasLayer(marcador)) grupo.removeLayer(marcador);
}

// Mostra/esconde marcadores conforme as categorias escolhidas e a pesquisa
function atualizarVisiveis() {
    if (!grupoMarcadoresServicos) return;
    const categorias = categoriasVisiveis();
    const termos = termosAtuais();
    let n = 0;
    locais.forEach((local) => {
        const mostrar = deveMostrar(local, categorias, termos);
        mostrarNoGrupo(grupoMarcadoresServicos, local.marcador, mostrar);
        if (mostrar) n++;
    });
    Object.keys(locaisCamadas).forEach((id) => {
        const ativa = el(`camada-${id}`)?.checked;
        locaisCamadas[id].forEach((local) => {
            const mostrar = deveMostrar(local, categorias, termos);
            mostrarNoGrupo(gruposCamadas[id], local.marcador, mostrar);
            if (mostrar && ativa) n++;
        });
    });

    // Anuncia a contagem para leitores de ecrã (os marcadores no mapa não são acessíveis por si só)
    const statusEl = el('servicos-count-status');
    if (statusEl) {
        statusEl.textContent = n === 1
            ? t('map.visible_count_one', '1 local visível no mapa')
            : fmt(t('map.visible_count', '{n} locais visíveis no mapa'), { n });
    }
}

/** Locais visíveis ordenados por distância a partir de um ponto (exportado para testes). */
export function ordenarPorDistancia(lista, ponto, categorias, max = MAX_LISTA) {
    return lista
        .filter((l) => !categorias || categorias.has(l.tipo))
        .map((l) => ({ ...l, distancia: distanciaMetros(ponto, l), rumo: rumo(ponto, l) }))
        .sort((a, b) => a.distancia - b.distancia)
        .slice(0, max);
}

// ---------- Pesquisa ----------
function configurarPesquisa() {
    el('pesquisa-locais')?.addEventListener('input', () => {
        atualizarVisiveis();
        atualizarLista();
    });
}

// ---------- Lista "Mais perto" ----------
function atualizarLista() {
    const ol = el('lista-perto');
    const secao = el('perto-lista-secao');
    const todos = [...locais, ...locaisCamadasAtivas()];
    if (!ol || (!ultimoPontoPesquisa && todos.length === 0)) return;
    if (secao) secao.hidden = false;

    const ref = pontoReferencia();
    const consulta = (el('pesquisa-locais')?.value || '').trim();
    const termos = termosPesquisa(consulta);
    const categorias = categoriasVisiveis();
    const titulo = el('perto-lista-titulo');
    if (titulo) {
        titulo.textContent = termos.length
            ? fmt(t('map.search_results', 'Resultados para «{q}»'), { q: consulta })
            : tituloLista(ref);
    }

    const focadoId = document.activeElement?.closest?.('#lista-perto [data-local]')?.dataset.local;
    const proximos = ordenarPorDistancia(todos.filter((l) => deveMostrar(l, categorias, termos)), ref);
    ol.replaceChildren();

    const vazio = el('lista-perto-vazia');
    if (vazio) {
        vazio.hidden = proximos.length > 0 || pesquisaEmCurso || (!ultimoPontoPesquisa && !termos.length);
        vazio.textContent = termos.length
            ? fmt(t('map.search_empty', 'Nenhum local carregado corresponde a «{q}». Experimente outra palavra, ou mova o mapa e toque em «Procurar nesta zona».'), { q: consulta })
            : t('map.nearest_empty', 'Nenhum local das categorias escolhidas por perto. Escolha outras categorias ou atualize.');
    }

    proximos.forEach((local) => {
        const config = configDe(local.tipo);
        const li = document.createElement('li');
        const btn = criar('button', 'lista-perto-item');
        btn.type = 'button';
        btn.dataset.local = local.id;

        const pin = criar('span', 'map-pin');
        pin.style.setProperty('--pin', config.color);
        pin.appendChild(criarSvgIcone(config.icon));

        const texto = criar('span', 'lista-perto-texto');
        const nome = criar('strong', '', local.nome || nomeCategoria(local.tipo));
        const distDir = fmt(t('map.list_meta', '{dist} a {dir}'), {
            dist: formatarDistancia(local.distancia, lingua()),
            dir: nomeDirecao(local.rumo)
        });
        const meta = criar('span', 'lista-perto-meta', local.nome ? `${distDir} · ${nomeCategoria(local.tipo)}` : distDir);
        texto.append(nome, meta);

        btn.append(pin, texto);
        btn.addEventListener('click', () => {
            mapa.setView([local.lat, local.lng], Math.max(mapa.getZoom?.() || 16, 17));
            local.marcador?.openPopup();
            selecionarDestino({ nome: nome.textContent, lat: local.lat, lng: local.lng });
        });
        li.appendChild(btn);
        ol.appendChild(li);
    });

    if (focadoId) ol.querySelector(`[data-local="${CSS.escape(focadoId)}"]`)?.focus();
}

// ---------- Destino e bússola ----------
function configurarDestino() {
    el('btn-destino-fechar')?.addEventListener('click', fecharDestino);
    el('btn-bussola')?.addEventListener('click', ativarBussola);
}

function selecionarDestino(d) {
    destino = { nome: d.nome, lat: Number(d.lat), lng: Number(d.lng) };
    chegadaAnunciada = false;
    const painel = el('destino-painel');
    if (!painel) return;
    painel.hidden = false;
    el('destino-nome').textContent = destino.nome;
    const link = el('destino-link');
    if (link) {
        link.href = linkNavegacao(destino.lat, destino.lng, navigator.userAgent);
        if (link.href.startsWith('geo:')) link.removeAttribute('target');
        else link.target = '_blank';
    }
    const btnBussola = el('btn-bussola');
    if (btnBussola) btnBussola.hidden = bussolaAtiva || typeof window.DeviceOrientationEvent === 'undefined';
    atualizarDestino();

    const anuncio = el('destino-status');
    if (anuncio) {
        anuncio.textContent = posicaoAtual
            ? fmt(t('map.dest_announce', 'Destino: {nome}, a {dist} a {dir}.'), {
                nome: destino.nome,
                dist: formatarDistancia(distanciaMetros(posicaoAtual, destino), lingua()),
                dir: nomeDirecao(rumo(posicaoAtual, destino))
            })
            : fmt(t('map.dest_announce_short', 'Destino: {nome}.'), { nome: destino.nome });
    }
    painel.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
}

function fecharDestino() {
    destino = null;
    const painel = el('destino-painel');
    if (painel) painel.hidden = true;
    if (linhaDestino) {
        mapa.removeLayer(linhaDestino);
        linhaDestino = null;
    }
}

function headingAtual() {
    if (headingBussola !== null) return { valor: headingBussola, fonte: 'bussola' };
    const { heading, speed } = posicaoAtual || {};
    if (typeof heading === 'number' && !Number.isNaN(heading) && (speed ?? 0) > 0.5) {
        return { valor: heading, fonte: 'movimento' };
    }
    return { valor: null, fonte: 'norte' };
}

function atualizarDestino() {
    if (!destino) return;
    const distEl = el('destino-distancia');
    const notaEl = el('destino-bussola-estado');
    const seta = el('destino-seta');

    if (!posicaoAtual) {
        if (distEl) distEl.textContent = t('map.need_location', 'Ative «Serviços perto de mim» para ver a distância e a direção.');
        if (seta) seta.hidden = true;
        return;
    }
    if (seta) seta.hidden = false;

    const d = distanciaMetros(posicaoAtual, destino);
    const r = rumo(posicaoAtual, destino);
    const chegou = d < CHEGADA_M;
    if (distEl) {
        distEl.textContent = chegou
            ? t('map.arrived_short', 'Chegou!')
            : fmt(t('map.list_meta', '{dist} a {dir}'), { dist: formatarDistancia(d, lingua()), dir: nomeDirecao(r) });
    }
    if (chegou && !chegadaAnunciada) {
        chegadaAnunciada = true;
        const anuncio = el('destino-status');
        if (anuncio) anuncio.textContent = fmt(t('map.arrived', 'Chegou a {nome}.'), { nome: destino.nome });
    } else if (d > CHEGADA_M * 2) {
        chegadaAnunciada = false;
    }

    const h = headingAtual();
    const ecra = window.screen?.orientation?.angle || 0;
    anguloAtualSeta = rodarSuave(anguloAtualSeta, anguloSeta(r, h.valor, h.valor === null ? 0 : ecra));
    seta?.style.setProperty('--angle', `${anguloAtualSeta}deg`);
    seta?.classList.toggle('is-north-up', h.valor === null);
    if (notaEl) {
        notaEl.textContent = {
            bussola: t('map.compass_on', 'Bússola ativa: segure o telemóvel na horizontal, com o topo virado para a frente.'),
            movimento: t('map.compass_movement', 'Sem bússola: a direção é calculada pelo seu movimento.'),
            norte: t('map.compass_none', 'Sem bússola: a seta mostra a direção em relação ao norte (topo do ecrã = norte).')
        }[h.fonte];
    }

    const pontos = [[posicaoAtual.lat, posicaoAtual.lng], [destino.lat, destino.lng]];
    if (linhaDestino) linhaDestino.setLatLngs(pontos);
    else linhaDestino = L.polyline(pontos, { className: 'map-route-line', weight: 3, dashArray: '6 8', interactive: false }).addTo(mapa);
}

function aoOrientar(e) {
    const h = headingDeEvento(e);
    if (h === null) return;
    headingBussola = h;
    atualizarDestino();
}

async function ativarBussola() {
    const btn = el('btn-bussola');
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) return;
    try {
        // iOS 13+: a permissão tem de ser pedida num gesto da pessoa
        if (typeof DOE.requestPermission === 'function') {
            const estado = await DOE.requestPermission();
            if (estado !== 'granted') throw new Error('denied');
        }
    } catch {
        const notaEl = el('destino-bussola-estado');
        if (notaEl) notaEl.textContent = t('map.compass_denied', 'Acesso à bússola recusado. A seta mostra a direção em relação ao norte.');
        return;
    }
    const evento = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(evento, aoOrientar);
    bussolaAtiva = true;
    if (btn) btn.hidden = true;
    atualizarDestino();
}

// ---------- Ficha do local ----------
/** Título de um local: o nome do OSM ou, sem nome, a categoria (e a rua, para o distinguir). */
function tituloLocal(local) {
    if (local.nome) return local.nome;
    if (!local.tipo || local.origem === 'link') return t('map.saved_place_title', 'Local guardado');
    const rua = local.tags?.['addr:street'];
    return rua ? `${nomeCategoria(local.tipo)} – ${rua}` : nomeCategoria(local.tipo);
}

function linhaComIcone(className, iconId, texto) {
    const p = criar('p', className);
    p.appendChild(criarSvgIcone(iconId));
    p.append(texto);
    return p;
}

/**
 * Ficha de um local (popup), construída com DOM: nomes, moradas, contactos e horários vêm do
 * OpenStreetMap e nunca passam por innerHTML.
 */
function criarFicha(local) {
    const tags = local.tags || {};
    const config = configDe(local.tipo);
    const ficha = criar('div', 'map-ficha');

    if (local.origem === 'link') {
        // Nome e categoria vêm do URL, que qualquer pessoa pode escrever: não os mostrar como dados do mapa
        ficha.appendChild(linhaComIcone('map-ficha-cat', 'i-star', t('map.shared_place', 'Local indicado na ligação (nome não verificado)')));
    } else if (local.tipo) {
        ficha.appendChild(linhaComIcone('map-ficha-cat', config.icon, nomeCategoria(local.tipo)));
    }
    const nomeFicha = local.origem === 'link' ? tituloLocal(local) : local.nome || (local.tipo ? nomeCategoria(local.tipo) : tituloLocal(local));
    const titulo = criar('strong', 'map-ficha-nome', nomeFicha);
    ficha.appendChild(titulo);

    const ref = pontoReferencia();
    const d = distanciaMetros(ref, local);
    if (d >= 1) ficha.appendChild(criar('p', 'map-ficha-dist', textoDistancia(d, ref)));

    const morada = formatarMorada(tags);
    if (morada) ficha.appendChild(linhaComIcone('map-ficha-morada', 'i-pin', morada));

    const { telefones, site, email } = contactosDe(tags);
    if (telefones.length || site || email) {
        const ul = criar('ul', 'map-ficha-contactos');
        const contacto = (iconId, rotulo, { href, texto }, externo = false) => {
            const li = criar('li');
            li.appendChild(criarSvgIcone(iconId));
            li.append(`${rotulo}: `);
            const a = criar('a', '', texto);
            a.href = href;
            if (externo) {
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
            }
            li.appendChild(a);
            ul.appendChild(li);
        };
        telefones.forEach((tel) => contacto('i-phone', t('map.contact_phone', 'Telefone'), tel));
        if (site) contacto('i-globe', t('map.contact_website', 'Site'), site, true);
        if (email) contacto('i-mail', t('map.contact_email', 'Email'), email);
        ficha.appendChild(ul);
    }

    const acesso = acessibilidadeDe(tags);
    if (acesso) {
        const textos = {
            yes: t('map.wheelchair_yes', 'Acessível em cadeira de rodas'),
            limited: t('map.wheelchair_limited', 'Acesso parcial em cadeira de rodas'),
            no: t('map.wheelchair_no', 'Sem acesso em cadeira de rodas')
        };
        ficha.appendChild(linhaComIcone(`map-ficha-acess is-${acesso}`, 'i-accessibility', textos[acesso]));
    }
    if (tags['toilets:wheelchair'] === 'yes' && tags.amenity !== 'toilets') {
        ficha.appendChild(linhaComIcone('map-ficha-acess is-yes', 'i-accessibility', t('map.toilets_wheelchair', 'Tem casa de banho acessível')));
    }

    // Horário do OSM: mostrado sempre com o aviso de que não foi verificado
    const linhas = formatarHorario(tags.opening_hours, nomesHorario());
    if (linhas.length) {
        const bloco = criar('div', 'map-ficha-horario');
        bloco.appendChild(linhaComIcone('map-ficha-rotulo', 'i-clock', t('map.hours_label', 'Horário')));
        const ul = criar('ul');
        linhas.forEach((l) => ul.appendChild(criar('li', '', l)));
        bloco.append(ul, criar('p', 'map-ficha-nota', t('map.hours_osm_note', 'Horário do OpenStreetMap, não verificado: pode estar desatualizado. Confirme com o local antes de ir.')));
        ficha.appendChild(bloco);
    }

    const acoes = criar('div', 'map-ficha-acoes');
    const seguir = criar('button', 'btn btn-secondary map-popup-follow', t('map.follow_compass', 'Seguir com bússola'));
    seguir.type = 'button';
    seguir.addEventListener('click', () => {
        mapa?.closePopup?.();
        selecionarDestino({ nome: titulo.textContent, lat: local.lat, lng: local.lng });
    });
    const link = criar('a', 'map-ficha-link', t('map.directions', 'Como chegar'));
    link.href = linkNavegacao(local.lat, local.lng, navigator.userAgent);
    if (!link.href.startsWith('geo:')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
    acoes.append(seguir, link);
    if (typeof window.createFavoriteButton === 'function') {
        const fav = window.createFavoriteButton(`mapa:${local.id}`, 'location', tituloLocal(local), urlLocal(local), {
            categoria: local.tipo, lat: local.lat, lng: local.lng
        });
        acoes.appendChild(fav);
    }
    ficha.appendChild(acoes);
    return ficha;
}

// ---------- Local pedido no URL (?local=) ----------
function mostrarLocalDoLink(pedido) {
    const local = {
        id: pedido.id || `ponto/${pedido.lat},${pedido.lng}`,
        tipo: pedido.tipo,
        origem: 'link',
        nome: pedido.nome,
        lat: pedido.lat,
        lng: pedido.lng,
        tags: pedido.nome ? { name: pedido.nome } : {}
    };
    mapa.setView([local.lat, local.lng], 17);
    local.marcador = L.marker([local.lat, local.lng], { icon: criarIconePersonalizado('i-star', 'var(--terra)'), zIndexOffset: 500, title: tituloLocal(local) })
        .bindPopup(() => criarFicha(local))
        .addTo(mapa);
    local.marcador.openPopup?.();
    localDoLink = local;
    // Local de uma camada temática: ligá-la para mostrar a ficha completa
    if (local.tipo && CAMADAS[local.tipo]) {
        const box = el(`camada-${local.tipo}`);
        if (box && !box.checked) {
            box.checked = true;
            alternarCamada(local.tipo, true);
        }
    }
}

/** Quando o local da ligação aparece nos dados carregados, troca o marcador provisório pelo verdadeiro. */
function resolverLocalDoLink() {
    if (!localDoLink || !/^(node|way|relation)\//.test(localDoLink.id)) return;
    const real = [...locais, ...Object.values(locaisCamadas).flat()].find((l) => l.id === localDoLink.id);
    if (!real) return;
    mapa.removeLayer(localDoLink.marcador);
    localDoLink = null;
    // «Perto de …» passa a usar o nome do OpenStreetMap em vez do que veio no URL
    if (referencia?.tipo === 'local') {
        referencia.nome = tituloLocal(real);
        atualizarLista();
    }
    real.marcador?.openPopup?.();
}

// ---------- Camadas temáticas ----------
// Camadas temáticas (dados OpenStreetMap via Overpass), carregadas só quando ativadas.
// Raio a partir do centro de Faro; cada filtro é um seletor Overpass QL aplicado a nwr.
const RAIO_CAMADAS_M = 6000;
export const CAMADAS = {
    coworking: {
        icon: 'i-laptop', color: 'var(--ria-deep)', nome: 'Coworking',
        filtros: ['["amenity"="coworking_space"]', '["office"="coworking"]']
    },
    wc_acessivel: {
        icon: 'i-accessibility', color: 'var(--ria)', nome: 'Casa de banho acessível',
        filtros: ['["amenity"="toilets"]["wheelchair"~"^(yes|designated)$"]', '["toilets:wheelchair"="yes"]']
    },
    estacionamento_pmr: {
        icon: 'i-parking', color: 'var(--ria)', nome: 'Estacionamento para pessoas com deficiência',
        filtros: ['["amenity"="parking_space"]["parking_space"="disabled"]', '["amenity"="parking"]["capacity:disabled"~"^[1-9]"]']
    },
    parque_canino: {
        icon: 'i-paw', color: 'var(--ok)', nome: 'Parque para cães',
        filtros: ['["leisure"="dog_park"]']
    },
    veterinario: {
        icon: 'i-paw', color: 'var(--terra)', nome: 'Veterinário',
        filtros: ['["amenity"="veterinary"]']
    }
};

/** Query Overpass QL para uma camada (nós, vias e relações à volta do centro). */
export function construirQueryCamada(id, centro = FARO_COORDENADAS, raio = RAIO_CAMADAS_M, timeoutS = OVERPASS_TIMEOUT_S) {
    const camada = CAMADAS[id];
    if (!camada) throw new Error(`Camada desconhecida: ${id}`);
    const area = `(around:${raio},${centro.lat},${centro.lng})`;
    const partes = camada.filtros.map((f) => `nwr${f}${area};`).join('\n            ');
    return `[out:json][timeout:${timeoutS}];
        (
            ${partes}
        );
        out center tags;`;
}

/** Camadas pedidas no URL: mapa.html?camada=coworking,veterinario (ids desconhecidos ignorados). */
export function camadasDoUrl(search) {
    const valor = new URLSearchParams(search || '').get('camada') || '';
    return [...new Set(valor.split(',').map((v) => v.trim()).filter((v) => Object.hasOwn(CAMADAS, v)))];
}

const gruposCamadas = {};   // id -> L.layerGroup (já carregado)
const locaisCamadas = {};   // id -> [{id, tipo, origem, nome, lat, lng, tags, marcador}]

function anunciarCamadas() {
    const statusEl = el('camadas-status');
    if (!statusEl) return;
    const partes = Object.keys(CAMADAS)
        .filter((id) => el(`camada-${id}`)?.checked && id in locaisCamadas)
        .map((id) => {
            const nome = t(`map.layer_${id}`, CAMADAS[id].nome);
            const n = locaisCamadas[id].length;
            return n === 0
                ? `${nome}: ${t('map.layers_none', 'nenhum local mapeado ainda')}`
                : `${nome}: ${n}`;
        });
    statusEl.textContent = partes.join(' · ');
}

async function carregarCamada(id) {
    const dados = await pedirOverpass(construirQueryCamada(id));
    const config = CAMADAS[id];
    const grupo = L.layerGroup();
    const lista = [];
    const vistos = new Set();
    (dados.elements || []).forEach((elemento) => {
        const lat = elemento.lat ?? elemento.center?.lat;
        const lng = elemento.lon ?? elemento.center?.lon;
        const chave = `${elemento.type}/${elemento.id}`;
        if (lat == null || lng == null || vistos.has(chave)) return;
        vistos.add(chave);
        const tags = elemento.tags || {};
        const local = { id: chave, tipo: id, origem: 'camada', nome: tags.name || '', lat, lng, tags };
        local.marcador = L.marker([lat, lng], { icon: criarIconePersonalizado(config.icon, config.color), title: tituloLocal(local) })
            .bindPopup(() => criarFicha(local))
            .addTo(grupo);
        lista.push(local);
    });
    gruposCamadas[id] = grupo;
    locaisCamadas[id] = lista;
    return grupo;
}

function aposMudarCamadas() {
    anunciarCamadas();
    atualizarVisiveis();
    atualizarLista();
}

async function alternarCamada(id, ativa) {
    if (!mapa) return;
    const checkbox = el(`camada-${id}`);
    if (!ativa) {
        if (gruposCamadas[id]) mapa.removeLayer(gruposCamadas[id]);
        aposMudarCamadas();
        return;
    }
    try {
        checkbox?.setAttribute('aria-busy', 'true');
        const grupo = gruposCamadas[id] || await carregarCamada(id);
        // A pessoa pode ter desmarcado enquanto carregava
        if (checkbox && !checkbox.checked) return;
        grupo.addTo(mapa);
    } catch (erro) {
        console.error(`Erro ao carregar camada ${id}:`, erro);
        const statusEl = el('camadas-status');
        if (statusEl) statusEl.textContent = t('map.layers_error', 'Não foi possível carregar a camada. Tente novamente.');
        if (checkbox) checkbox.checked = false;
        return;
    } finally {
        checkbox?.removeAttribute('aria-busy');
    }
    aposMudarCamadas();
    resolverLocalDoLink();
}

function configurarCamadas() {
    Object.keys(CAMADAS).forEach((id) => {
        const checkbox = el(`camada-${id}`);
        checkbox?.addEventListener('change', () => alternarCamada(id, checkbox.checked));
    });
    // Ligações diretas a partir de outras páginas (ex.: mapa.html?camada=veterinario)
    camadasDoUrl(window.location.search).forEach((id) => {
        const checkbox = el(`camada-${id}`);
        if (checkbox) {
            checkbox.checked = true;
            alternarCamada(id, true);
        }
    });
}

// Inicializar mapa quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarMapa);
} else {
    // DOM já está pronto
    inicializarMapa();
}
