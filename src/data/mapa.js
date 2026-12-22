import L from '../vendor/leaflet.js';

// mapa.js — mapa interativo de Faro: "perto de mim" (posição ao vivo, lista por distância,
// seta-bússola até ao destino escolhido) e camadas temáticas. Dados: OpenStreetMap via Overpass.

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

/** Query Overpass QL com todas as categorias pedidas à volta de um ponto. */
export function construirQueryPerto(lat, lng, raio = RAIO_PERTO_M, ids = Object.keys(SERVICOS_PERTO), timeoutS = OVERPASS_TIMEOUT_S) {
    const area = `(around:${raio},${Number(lat)},${Number(lng)})`;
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

// ---------- i18n ----------
function t(chave, fallback) {
    return (window.i18n && window.i18n.t(chave)) || fallback;
}
function fmt(texto, vars = {}) {
    return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
}
function lingua() {
    return (document.documentElement.lang || 'pt').slice(0, 2);
}
function nomeCategoria(id) {
    return t(`map.cat_${id}`, SERVICOS_PERTO[id]?.nome || id);
}
const DIRECOES_PT = { N: 'norte', NE: 'nordeste', E: 'este', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' };
function nomeDirecao(g) {
    const p = pontoCardeal(g);
    return t(`map.dir_${p}`, DIRECOES_PT[p]);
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
let ultimoPontoPesquisa = null;
let pesquisaEmCurso = false;
let locais = [];                  // [{id, tipo, nome, lat, lng, marcador}]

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

function definirEstado(texto) {
    const s = el('perto-status');
    if (s) s.textContent = texto;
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
        mapa = L.map('mapa').setView([FARO_COORDENADAS.lat, FARO_COORDENADAS.lng], 13);

        // Adiciona camada de tiles do OpenStreetMap
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 10
        }).addTo(mapa);

        // Marcador principal em Faro (popup construído quando abre, já com as traduções carregadas)
        L.marker([FARO_COORDENADAS.lat, FARO_COORDENADAS.lng]).addTo(mapa).bindPopup(() => {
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

        configurarControlesServicos();
        configurarDestino();
        configurarCamadas();
    } catch (erro) {
        console.error('Erro ao inicializar o mapa:', erro);
    }
}

// ---------- "Perto de mim": posição ao vivo ----------
function configurarControlesServicos() {
    el('btn-localizacao')?.addEventListener('click', () => {
        if (watchId === null) iniciarSeguimento();
    });
    el('btn-parar')?.addEventListener('click', () => pararSeguimento());
    el('btn-atualizar')?.addEventListener('click', () => {
        if (posicaoAtual) pesquisarPerto(posicaoAtual);
    });

    Object.keys(SERVICOS_PERTO).forEach((id) => {
        el(`filtro-${id}`)?.addEventListener('change', () => {
            atualizarServicosVisiveis();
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

function aoReceberPosicao(posicao) {
    // Coordenadas não são registadas nem guardadas (privacidade).
    const { latitude, longitude, accuracy, heading, speed } = posicao.coords;
    posicaoAtual = { lat: latitude, lng: longitude, accuracy, heading, speed };
    const latlng = [latitude, longitude];

    if (!marcadorUsuario) {
        marcadorUsuario = L.marker(latlng, {
            icon: L.divIcon({
                html: '<span class="map-pin-user"></span>',
                className: 'user-location-icon',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            }),
            zIndexOffset: 1000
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
        const filtros = el('filtros-servicos');
        if (filtros) filtros.hidden = false;
        const acoes = el('perto-acoes');
        if (acoes) acoes.hidden = false;
    }

    if (!pesquisaEmCurso && (!ultimoPontoPesquisa || distanciaMetros(ultimoPontoPesquisa, posicaoAtual) > NOVA_PESQUISA_M)) {
        pesquisarPerto(posicaoAtual);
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

async function pesquisarPerto(ponto) {
    pesquisaEmCurso = true;
    const centro = { lat: ponto.lat, lng: ponto.lng };
    definirEstado(t('map.searching', 'A procurar locais perto de si…'));
    try {
        const dados = await pedirOverpass(construirQueryPerto(centro.lat, centro.lng));

        grupoMarcadoresServicos.clearLayers();
        locais = [];
        const vistos = new Set();
        (dados.elements || []).forEach((elemento) => {
            const lat = elemento.lat ?? elemento.center?.lat;
            const lng = elemento.lon ?? elemento.center?.lon;
            const tipo = classificarElemento(elemento.tags);
            const chave = `${elemento.type}/${elemento.id}`;
            if (lat == null || lng == null || !tipo || vistos.has(chave)) return;
            vistos.add(chave);
            const config = SERVICOS_PERTO[tipo];
            const local = { id: chave, tipo, nome: elemento.tags?.name || '', lat, lng };
            const marcador = L.marker([lat, lng], { icon: criarIconePersonalizado(config.icon, config.color) });
            marcador.options.serviceTipo = tipo;
            marcador.bindPopup(criarPopup(elemento, { ...config, nome: nomeCategoria(tipo) }, lat, lng));
            marcador.addTo(grupoMarcadoresServicos);
            local.marcador = marcador;
            locais.push(local);
        });
        ultimoPontoPesquisa = centro;
        definirEstado(fmt(t('map.found', '{n} locais encontrados num raio de {raio}.'), {
            n: locais.length,
            raio: formatarDistancia(RAIO_PERTO_M, lingua())
        }));
        atualizarServicosVisiveis();
        atualizarLista();
    } catch (erro) {
        console.error('Erro ao buscar serviços:', erro);
        definirEstado(t('map.search_error', 'Não foi possível carregar os locais perto de si. Verifique a ligação e tente novamente.'));
    } finally {
        pesquisaEmCurso = false;
    }
}

function categoriasVisiveis() {
    return new Set(Object.keys(SERVICOS_PERTO).filter((id) => el(`filtro-${id}`)?.checked));
}

// Mostra/esconde marcadores conforme as categorias escolhidas
function atualizarServicosVisiveis() {
    if (!grupoMarcadoresServicos) return;
    const visiveis = categoriasVisiveis();
    let n = 0;
    locais.forEach(({ tipo, marcador }) => {
        const mostrar = visiveis.has(tipo);
        if (mostrar && !grupoMarcadoresServicos.hasLayer(marcador)) grupoMarcadoresServicos.addLayer(marcador);
        if (!mostrar && grupoMarcadoresServicos.hasLayer(marcador)) grupoMarcadoresServicos.removeLayer(marcador);
        if (mostrar) n++;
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

// ---------- Lista "Mais perto" ----------
function atualizarLista() {
    const ol = el('lista-perto');
    const secao = el('perto-lista-secao');
    if (!ol || !posicaoAtual) return;
    if (secao) secao.hidden = false;

    const focadoId = document.activeElement?.closest?.('#lista-perto [data-local]')?.dataset.local;
    const proximos = ordenarPorDistancia(locais, posicaoAtual, categoriasVisiveis());
    ol.replaceChildren();

    const vazio = el('lista-perto-vazia');
    if (vazio) vazio.hidden = proximos.length > 0 || pesquisaEmCurso || !ultimoPontoPesquisa;

    proximos.forEach((local) => {
        const config = SERVICOS_PERTO[local.tipo];
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lista-perto-item';
        btn.dataset.local = local.id;

        const pin = document.createElement('span');
        pin.className = 'map-pin';
        pin.style.setProperty('--pin', config.color);
        pin.appendChild(criarSvgIcone(config.icon));

        const texto = document.createElement('span');
        texto.className = 'lista-perto-texto';
        const nome = document.createElement('strong');
        nome.textContent = local.nome || nomeCategoria(local.tipo);
        const meta = document.createElement('span');
        meta.className = 'lista-perto-meta';
        const distDir = fmt(t('map.list_meta', '{dist} a {dir}'), {
            dist: formatarDistancia(local.distancia, lingua()),
            dir: nomeDirecao(local.rumo)
        });
        meta.textContent = local.nome ? `${distDir} · ${nomeCategoria(local.tipo)}` : distDir;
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

// Popup de um elemento OSM, construído com DOM (nomes/moradas/telefones vêm do OSM: nunca usar innerHTML)
function criarPopup(elemento, config, lat, lng) {
    const tags = elemento.tags || {};
    const popupContent = document.createElement('div');
    popupContent.style.textAlign = 'center';
    popupContent.style.minWidth = '150px';

    const iconWrap = document.createElement('div');
    iconWrap.style.fontSize = '24px';
    iconWrap.style.marginBottom = '8px';
    iconWrap.appendChild(criarSvgIcone(config.icon));

    const titulo = document.createElement('strong');
    titulo.textContent = tags.name || config.nome;
    popupContent.append(iconWrap, titulo, document.createElement('br'));

    const endereco = tags['addr:street'] || '';
    const numero = tags['addr:housenumber'] || '';
    if (endereco) {
        const morada = document.createElement('small');
        morada.textContent = `${endereco}${numero ? ', ' + numero : ''}`;
        popupContent.append(morada, document.createElement('br'));
    }

    const telefone = tags.phone || tags['contact:phone'];
    if (telefone) {
        const tel = document.createElement('a');
        tel.href = `tel:${String(telefone).replace(/[^\d+]/g, '')}`;
        tel.textContent = telefone;
        const small = document.createElement('small');
        small.appendChild(tel);
        popupContent.append(small, document.createElement('br'));
    }

    if (tags.opening_hours) {
        const horario = document.createElement('small');
        horario.textContent = tags.opening_hours;
        popupContent.append(horario, document.createElement('br'));
    }

    const seguir = document.createElement('button');
    seguir.type = 'button';
    seguir.className = 'btn btn-secondary map-popup-follow';
    seguir.textContent = t('map.follow_compass', 'Seguir com bússola');
    seguir.addEventListener('click', () => {
        mapa?.closePopup?.();
        selecionarDestino({ nome: titulo.textContent, lat, lng });
    });
    popupContent.appendChild(seguir);

    const linkWrap = document.createElement('small');
    const link = document.createElement('a');
    link.href = linkNavegacao(lat, lng, navigator.userAgent);
    if (!link.href.startsWith('geo:')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
    link.textContent = t('map.directions', 'Como chegar');
    linkWrap.appendChild(link);
    popupContent.append(document.createElement('br'), linkWrap);
    return popupContent;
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
    return [...new Set(valor.split(',').map((v) => v.trim()).filter((v) => v in CAMADAS))];
}

const gruposCamadas = {};   // id -> L.layerGroup (já carregado)
const contagemCamadas = {}; // id -> número de locais

function anunciarCamadas() {
    const statusEl = el('camadas-status');
    if (!statusEl) return;
    const partes = Object.keys(CAMADAS)
        .filter((id) => el(`camada-${id}`)?.checked && id in contagemCamadas)
        .map((id) => {
            const nome = t(`map.layer_${id}`, CAMADAS[id].nome);
            const n = contagemCamadas[id];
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
    let n = 0;
    dados.elements.forEach((elemento) => {
        const lat = elemento.lat || elemento.center?.lat;
        const lng = elemento.lon || elemento.center?.lon;
        if (!lat || !lng) return;
        L.marker([lat, lng], { icon: criarIconePersonalizado(config.icon, config.color) })
            .bindPopup(criarPopup(elemento, config, lat, lng))
            .addTo(grupo);
        n++;
    });
    gruposCamadas[id] = grupo;
    contagemCamadas[id] = n;
    return grupo;
}

async function alternarCamada(id, ativa) {
    if (!mapa) return;
    const checkbox = el(`camada-${id}`);
    if (!ativa) {
        if (gruposCamadas[id]) mapa.removeLayer(gruposCamadas[id]);
        anunciarCamadas();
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
    anunciarCamadas();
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
