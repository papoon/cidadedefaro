// search.js - Sistema de pesquisa global
//
// Cada entrada do índice tem os textos em português e, em `en`, os ingleses. A pesquisa
// procura sempre nas duas línguas; o resultado aparece na língua da página.

import { applyTranslations } from '../intl/apply-translations.js';
import { siteUrl } from './site-root.js';

// Listas pesquisáveis pelo nome, carregadas só quando a pesquisa é aberta
const PLACE_SOURCES = [
    { file: 'assets/data/farmacias.json', page: 'saude.html', type: 'Farmácia', category: 'pharmacy' },
    { file: 'assets/data/restaurantes.json', page: 'restaurantes.html', type: 'Restaurante', category: 'restaurant' },
    { file: 'assets/data/hoteis.json', page: 'hoteis.html', type: 'Hotel', category: 'lodging' }
];

// Grupos de resultados e filtros, por esta ordem quando têm a mesma relevância.
// `location` fica para locais acrescentados sem categoria própria.
const CATEGORIES = {
    page: ['search.cat_page', 'Páginas'],
    service: ['search.cat_service', 'Serviços'],
    pharmacy: ['search.cat_pharmacy', 'Farmácias'],
    restaurant: ['search.cat_restaurant', 'Onde comer'],
    lodging: ['search.cat_lodging', 'Onde ficar'],
    location: ['search.cat_location', 'Locais']
};
const CATEGORY_ORDER = Object.keys(CATEGORIES);

// Sugestões com a caixa vazia ou quando não há resultados
const POPULAR_SEARCHES = {
    pt: ['Farmácia de serviço', 'Urgências', 'Autocarro 16', 'Praias', 'Restaurantes', 'Arrendar casa'],
    en: ['On-duty pharmacy', 'Emergency', 'Bus 16', 'Beaches', 'Restaurants', 'Rent']
};

/**
 * Categoria de uma entrada do índice (páginas e serviços usam o próprio `type`)
 */
function categoryOf(item) {
    return item.category || (CATEGORIES[item.type] ? item.type : 'location');
}

// Tradução do campo `tipo` dos JSON
const PLACE_TYPES_EN = {
    'Farmácia': 'Pharmacy',
    'Restaurante': 'Restaurant',
    'Café': 'Café',
    'Pastelaria': 'Pastry shop',
    'Hotel': 'Hotel',
    'Hostel': 'Hostel',
    'Alojamento Local': 'Guest house'
};

/**
 * Normaliza texto para comparação: minúsculas e sem acentos ("Saúde" -> "saude")
 * @param {string} text
 * @returns {string}
 */
function normalizeText(text) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Textos de uma entrada na língua pedida (português se faltar a tradução)
 */
function localize(item, lang) {
    return lang === 'en' && item.en ? item.en : item;
}

/**
 * Converte um item dos JSON (farmácia, restaurante, hotel) numa entrada do índice.
 * A morada (`address`) é pesquisável mas vale pouco: "Almeida" traz primeiro a Farmácia
 * Almeida e só depois o que fica na Rua Brites de Almeida.
 */
function placeToEntry(place, source) {
    const type = place.tipo || source.type;
    const texts = (label) => ({
        title: place.nome,
        detail: [label, place.morada].filter(Boolean).join(' · '),
        // Sem repetir o tipo que já está no nome, para as páginas ficarem à frente em termos gerais
        keywords: normalizeText(place.nome).includes(normalizeText(label)) ? [] : [label]
    });
    return {
        id: place.id,
        type: 'location',
        category: source.category,
        address: place.morada || '',
        url: `${source.page}#${place.id}`,
        ...texts(type),
        en: texts(PLACE_TYPES_EN[type] || type)
    };
}

/**
 * Classe para gerir pesquisa global
 */
class SearchManager {
    constructor() {
        this.searchIndex = [];
        this.pendingSources = [...PLACE_SOURCES];
        this.placesRequest = null;
        this.initializeIndex();
    }

    /**
     * Junta ao índice as farmácias, restaurantes e hotéis. Cada lista é pedida uma vez;
     * as que falharem (sem rede) voltam a ser tentadas na chamada seguinte.
     * @returns {Promise<void>} Nunca é rejeitada: sem os dados, as páginas continuam pesquisáveis
     */
    loadPlaces() {
        if (!this.placesRequest) {
            this.placesRequest = Promise.all(this.pendingSources.map(source => this.loadSource(source)))
                .then(() => { this.placesRequest = null; });
        }
        return this.placesRequest;
    }

    async loadSource(source) {
        try {
            const response = await fetch(siteUrl(source.file));
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const places = await response.json();
            places.forEach(place => this.addToIndex(placeToEntry(place, source)));
            this.pendingSources = this.pendingSources.filter(pending => pending !== source);
        } catch (error) {
            console.warn(`Pesquisa: ${source.file} indisponível`, error);
        }
    }

    /**
     * Inicializa o índice de pesquisa
     */
    initializeIndex() {
        // Páginas principais
        this.searchIndex = [
            {
                id: 'page-inicio',
                type: 'page',
                title: 'Início',
                description: 'Página inicial do Faro Formoso',
                url: 'index.html',
                keywords: ['início', 'home', 'principal', 'guia', 'faro', 'faro formoso'],
                en: {
                    title: 'Home',
                    description: 'Faro Formoso home page',
                    keywords: ['home', 'start', 'main', 'guide', 'city guide']
                }
            },
            {
                id: 'page-transportes',
                type: 'page',
                title: 'Transportes',
                description: 'Autocarros, comboios e autocarros regionais de dia; táxis e TVDE à noite',
                url: 'transportes.html',
                keywords: ['transportes', 'autocarros', 'comboios', 'mobilidade', 'público', 'próximo', 'linha', 'montenegro', 'gambelas', 'universidade', 'estoi', 'vamus', 'cp', 'estação'],
                en: {
                    title: 'Transport',
                    description: 'City buses, trains and regional coaches by day; taxis and ride-hailing at night',
                    keywords: ['transport', 'bus', 'buses', 'train', 'taxi', 'uber', 'bolt', 'night', 'public transport', 'university', 'gambelas', 'montenegro', 'estoi', 'vamus', 'station']
                }
            },
            {
                id: 'page-saude',
                type: 'page',
                title: 'Saúde',
                description: 'Centros de saúde, hospitais e serviços médicos',
                url: 'saude.html',
                keywords: ['saúde', 'hospital', 'centro saúde', 'médico', 'emergência', 'inem'],
                en: {
                    title: 'Health',
                    description: 'Health centres, hospitals and medical services',
                    keywords: ['health', 'hospital', 'health centre', 'doctor', 'emergency', 'pharmacy', 'clinic']
                }
            },
            {
                id: 'page-ambiente',
                type: 'page',
                title: 'Ambiente',
                description: 'Sustentabilidade, reciclagem e espaços verdes',
                url: 'ambiente.html',
                keywords: ['ambiente', 'reciclagem', 'sustentabilidade', 'verde', 'parques'],
                en: {
                    title: 'Environment',
                    description: 'Sustainability, recycling and green spaces',
                    keywords: ['environment', 'recycling', 'sustainability', 'green', 'parks', 'waste', 'rubbish']
                }
            },
            {
                id: 'page-lazer',
                type: 'page',
                title: 'Lazer',
                description: 'Cultura, turismo e atividades de lazer',
                url: 'lazer.html',
                keywords: ['lazer', 'cultura', 'turismo', 'atividades', 'diversão', 'museus'],
                en: {
                    title: 'Leisure',
                    description: 'Culture, tourism and leisure activities',
                    keywords: ['leisure', 'culture', 'tourism', 'activities', 'fun', 'museums', 'sightseeing']
                }
            },
            {
                id: 'page-fazer-hoje',
                type: 'page',
                title: 'O que fazer hoje',
                description: 'Sugestões de atividades para hoje',
                url: 'oque-fazer-hoje.html',
                keywords: ['hoje', 'fazer', 'atividades', 'eventos', 'agenda'],
                en: {
                    title: 'What to do today',
                    description: 'Ideas for things to do today',
                    keywords: ['today', 'things to do', 'activities', 'events', 'what\'s on']
                }
            },
            {
                id: 'page-planeador',
                type: 'page',
                title: 'Planeador de atividades',
                description: 'Roteiro à medida do seu tempo, interesses e orçamento',
                url: 'planeador.html',
                keywords: ['planeador', 'roteiro', 'itinerário', 'atividades', 'visitar', 'turismo', 'chuva'],
                en: {
                    title: 'Activity planner',
                    description: 'An itinerary to suit your time, interests and budget',
                    keywords: ['planner', 'itinerary', 'activities', 'sightseeing', 'things to do', 'rain']
                }
            },
            {
                id: 'page-mapa',
                type: 'page',
                title: 'Mapa',
                description: 'Mapa interativo de Faro',
                url: 'mapa.html',
                keywords: ['mapa', 'localização', 'navegação', 'locais'],
                en: {
                    title: 'Map',
                    description: 'Interactive map of Faro',
                    keywords: ['map', 'location', 'navigation', 'places']
                }
            },
            {
                id: 'page-problemas',
                type: 'page',
                title: 'Problemas Frequentes',
                description: 'Saiba como resolver problemas urbanos comuns',
                url: 'problemas-frequentes.html',
                keywords: ['problemas', 'ajuda', 'resolver', 'faq', 'questões'],
                en: {
                    title: 'Common Issues',
                    description: 'How to solve everyday problems in the city',
                    keywords: ['problems', 'issues', 'help', 'solve', 'faq', 'questions']
                }
            },
            {
                id: 'page-viver',
                type: 'page',
                title: 'Viver em Faro',
                description: 'Guia essencial para novos residentes',
                url: 'viver-em-faro.html',
                keywords: ['viver', 'residentes', 'morar', 'habitação', 'essencial'],
                en: {
                    title: 'Living in Faro',
                    description: 'Essential guide for new residents',
                    keywords: ['living', 'residents', 'moving', 'relocate', 'housing', 'expat']
                }
            },
            {
                id: 'page-mobilidade',
                type: 'page',
                title: 'Mobilidade',
                description: 'Informações sobre mobilidade na cidade',
                url: 'mobilidade.html',
                keywords: ['mobilidade', 'deslocar', 'circulação', 'transporte'],
                en: {
                    title: 'Mobility',
                    description: 'Travel times and parking in the city',
                    keywords: ['mobility', 'getting around', 'parking', 'bike', 'walking', 'car']
                }
            },
            {
                id: 'page-praias',
                type: 'page',
                title: 'Praias e Ilhas',
                description: 'Barcos para as ilhas, último regresso e como chegar à Praia de Faro',
                url: 'praias.html',
                keywords: ['praias', 'praia', 'ilhas', 'barco', 'ferry', 'culatra', 'farol', 'deserta', 'beach', 'autocarro 16'],
                en: {
                    title: 'Beaches & Islands',
                    description: 'Ferries to the islands, last boat back and how to get to Praia de Faro',
                    keywords: ['beaches', 'beach', 'islands', 'island', 'boat', 'ferry', 'culatra', 'farol', 'deserta', 'bus 16']
                }
            },
            {
                id: 'page-chegar',
                type: 'page',
                title: 'Chegar a Faro',
                description: 'Do aeroporto ao centro: autocarro 16, táxi, TVDE, comboio e autocarros regionais',
                url: 'chegar-a-faro.html',
                keywords: ['aeroporto', 'airport', 'chegar', 'chegada', 'arrival', 'autocarro 16', 'táxi', 'uber', 'bolt', 'comboio', 'cp', 'vamus', 'flixbus'],
                en: {
                    title: 'Arriving in Faro',
                    description: 'From the airport to the centre: bus 16, taxi, ride-hailing, train and regional buses',
                    keywords: ['airport', 'arriving', 'arrival', 'transfer', 'bus 16', 'taxi', 'uber', 'bolt', 'train', 'regional buses']
                }
            },
            {
                id: 'page-restaurantes',
                type: 'page',
                title: 'Onde Comer',
                description: 'Restaurantes, cafés e pastelarias em Faro',
                url: 'restaurantes.html',
                keywords: ['restaurantes', 'restaurante', 'comer', 'comida', 'almoço', 'jantar', 'cafés', 'pastelarias', 'gastronomia'],
                en: {
                    title: 'Where to Eat',
                    description: 'Restaurants, cafés and pastry shops in Faro',
                    keywords: ['restaurants', 'restaurant', 'eat', 'food', 'lunch', 'dinner', 'cafés', 'coffee', 'pastry shops']
                }
            },
            {
                id: 'page-hoteis',
                type: 'page',
                title: 'Onde Ficar',
                description: 'Hotéis, hostels e alojamento em Faro',
                url: 'hoteis.html',
                keywords: ['hotéis', 'hotel', 'hostel', 'alojamento', 'dormir', 'estadia', 'alojamento local'],
                en: {
                    title: 'Where to Stay',
                    description: 'Hotels, hostels and accommodation in Faro',
                    keywords: ['hotels', 'hotel', 'hostel', 'accommodation', 'sleep', 'stay', 'guest house']
                }
            },
            {
                id: 'page-estudantes',
                type: 'page',
                title: 'Estudar em Faro',
                description: 'Residências da UAlg, autocarros para os campi, cantinas e bolsas',
                url: 'estudantes.html',
                keywords: ['estudantes', 'estudante', 'universidade', 'ualg', 'residência', 'residências', 'cantina', 'bolsa', 'erasmus', 'gambelas', 'penha', 'quarto'],
                en: {
                    title: 'Studying in Faro',
                    description: 'University residences, buses to campus, canteens and grants',
                    keywords: ['students', 'student', 'university', 'ualg', 'residence', 'halls', 'canteen', 'grant', 'erasmus', 'gambelas', 'penha', 'room']
                }
            },
            {
                id: 'page-idosos',
                type: 'page',
                title: 'Faro para Idosos',
                description: 'Apoio social, centros de dia, transporte e atividades para a população sénior',
                url: 'idosos.html',
                keywords: ['idosos', 'idoso', 'sénior', 'seniores', 'terceira idade', 'reformados', 'centro de dia', 'apoio social', 'calor'],
                en: {
                    title: 'Faro for Seniors',
                    description: 'Social support, day centres, transport and activities for older people',
                    keywords: ['seniors', 'elderly', 'older people', 'retired', 'pensioners', 'day centre', 'social support', 'heat']
                }
            },
            {
                id: 'page-historia',
                type: 'page',
                title: 'História',
                description: 'Cronologia e património histórico de Faro',
                url: 'historia-faro.html',
                keywords: ['história', 'cronologia', 'património', 'monumentos', 'romanos', 'ossonoba', 'muralhas', 'terramoto'],
                en: {
                    title: 'History',
                    description: 'Timeline and historic heritage of Faro',
                    keywords: ['history', 'timeline', 'heritage', 'monuments', 'romans', 'ossonoba', 'walls', 'earthquake']
                }
            },
            {
                id: 'page-saude-agora',
                type: 'page',
                title: 'Saúde: Onde Ir Agora',
                description: 'Urgências, SNS 24, centros de saúde e farmácias de serviço',
                url: 'saude-onde-ir-agora.html',
                keywords: ['onde ir agora', 'urgência', 'urgências', 'sns 24', '808 24 24 24', '112', 'farmácia de serviço', 'intoxicação', 'doente'],
                en: {
                    title: 'Health: Where to Go Now',
                    description: 'A&E, SNS 24, health centres and on-duty pharmacies',
                    keywords: ['where to go now', 'urgent care', 'emergency', 'a&e', 'sns 24', '112', 'on-duty pharmacy', 'poisoning', 'sick']
                }
            },
            {
                id: 'page-favoritos',
                type: 'page',
                title: 'Favoritos',
                description: 'Os locais e páginas que guardou',
                url: 'favoritos.html',
                keywords: ['favoritos', 'guardados', 'os meus favoritos'],
                en: {
                    title: 'Favourites',
                    description: 'The places and pages you saved',
                    keywords: ['favourites', 'favorites', 'saved', 'bookmarks']
                }
            },
            {
                id: 'page-sobre',
                type: 'page',
                title: 'Sobre o Projeto',
                description: 'Projeto comunitário e independente: objetivo, tecnologias e fontes de dados',
                url: 'sobre-projeto.html',
                keywords: ['sobre', 'projeto', 'contacto', 'fontes', 'dados abertos', 'comunitário'],
                en: {
                    title: 'About the Project',
                    description: 'An independent community project: purpose, technology and data sources',
                    keywords: ['about', 'project', 'contact', 'sources', 'open data', 'community']
                }
            },
            {
                id: 'page-sugestoes',
                type: 'page',
                title: 'Sugestões',
                description: 'Proponha uma funcionalidade, uma página nova ou uma melhoria para o site',
                url: 'sugestoes.html',
                keywords: ['sugestão', 'sugestões', 'ideia', 'funcionalidade', 'feedback', 'melhoria', 'propor', 'erro'],
                en: {
                    title: 'Suggestions',
                    description: 'Suggest a feature, a new page or an improvement for the site',
                    keywords: ['suggestion', 'idea', 'feature', 'feedback', 'improvement', 'request', 'error']
                }
            },
            {
                id: 'checklist-novo-residente',
                type: 'service',
                title: 'Checklist: Novo Residente em Faro',
                description: 'NIF, NISS, AIMA, registo UE, centro de saúde, Junta de Freguesia e água',
                url: 'viver-em-faro.html#checklist-title',
                keywords: ['nif', 'niss', 'aima', 'residência', 'autorização de residência', 'crue', 'número de utente', 'atestado', 'junta de freguesia', 'chave móvel digital', 'mudar para faro', 'expat', 'burocracia', 'documentos'],
                en: {
                    title: 'Checklist: New Resident in Faro',
                    description: 'NIF, NISS, AIMA, EU registration, health centre, parish council and water',
                    keywords: ['tax number', 'social security', 'residence permit', 'eu registration', 'health number', 'proof of address', 'parish council', 'digital mobile key', 'moving to faro', 'expat', 'paperwork', 'documents']
                }
            },
            {
                id: 'page-frases',
                type: 'page',
                title: 'Frases Úteis em Português',
                description: 'Português de Portugal com tradução e pronúncia: farmácia, médico, restaurante, transportes',
                url: 'frases-uteis.html',
                keywords: ['frases', 'phrases', 'português', 'portuguese', 'língua', 'language', 'traduzir', 'pronúncia', 'falar'],
                en: {
                    title: 'Useful Phrases in Portuguese',
                    description: 'European Portuguese with translation and pronunciation: pharmacy, doctor, restaurant, transport',
                    keywords: ['phrases', 'portuguese', 'language', 'translate', 'pronunciation', 'speak']
                }
            },
            {
                id: 'arrendamento-burlas',
                type: 'service',
                title: 'Arrendar Casa sem Burlas',
                description: 'Sinais de burla, contrato, recibos de renda, Porta 65 Jovem',
                url: 'viver-em-faro.html#rental-title',
                keywords: ['arrendar', 'arrendamento', 'renda', 'casa', 'burla', 'senhorio', 'contrato', 'porta 65', 'rent', 'scam', 'habitação'],
                en: {
                    title: 'Renting a Home without Scams',
                    description: 'Signs of a scam, contracts, rent receipts, Porta 65 Jovem',
                    keywords: ['rent', 'renting', 'rental', 'house', 'flat', 'apartment', 'scam', 'landlord', 'contract', 'housing']
                }
            },
            {
                id: 'mapa-coworking',
                type: 'service',
                title: 'Coworking e trabalho remoto',
                description: 'Coworkings no mapa, cartões SIM e roaming',
                url: 'mapa.html?camada=coworking',
                keywords: ['coworking', 'cowork', 'trabalho remoto', 'remote work', 'nómada digital', 'digital nomad', 'sim', 'esim', 'internet'],
                en: {
                    title: 'Coworking and remote work',
                    description: 'Coworking spaces on the map, SIM cards and roaming',
                    keywords: ['coworking', 'remote work', 'digital nomad', 'sim card', 'esim', 'internet', 'roaming']
                }
            },
            {
                id: 'mapa-acessibilidade',
                type: 'service',
                title: 'Acessibilidade no mapa',
                description: 'Casas de banho acessíveis e estacionamento para pessoas com deficiência',
                url: 'mapa.html?camada=wc_acessivel,estacionamento_pmr',
                keywords: ['acessível', 'acessibilidade', 'cadeira de rodas', 'wheelchair', 'casa de banho', 'wc', 'estacionamento', 'deficiência', 'mobilidade reduzida'],
                en: {
                    title: 'Accessibility on the map',
                    description: 'Accessible toilets and disabled parking',
                    keywords: ['accessible', 'accessibility', 'wheelchair', 'toilet', 'restroom', 'disabled parking', 'disability', 'reduced mobility']
                }
            },
            {
                id: 'mapa-animais',
                type: 'service',
                title: 'Animais: veterinários e parques para cães',
                description: 'Veterinários, parques caninos, microchip e regras das praias',
                url: 'mapa.html?camada=veterinario,parque_canino',
                keywords: ['veterinário', 'vet', 'cão', 'cães', 'gato', 'animais', 'pet', 'dog', 'parque canino', 'siac', 'microchip'],
                en: {
                    title: 'Pets: vets and dog parks',
                    description: 'Vets, dog parks, microchips and beach rules',
                    keywords: ['vet', 'veterinarian', 'dog', 'dogs', 'cat', 'pets', 'animals', 'dog park', 'microchip']
                }
            },
            {
                id: 'domingo-fora-de-epoca',
                type: 'service',
                title: 'Domingo e Fora de Época',
                description: 'O que está aberto ao domingo e entre novembro e abril',
                url: 'oque-fazer-hoje.html#off-season-title',
                keywords: ['domingo', 'sunday', 'aberto', 'open', 'fechado', 'closed', 'inverno', 'winter', 'fora de época', 'off-season', 'horários'],
                en: {
                    title: 'Sundays and Off-Season',
                    description: 'What is open on Sundays and between November and April',
                    keywords: ['sunday', 'open', 'closed', 'winter', 'off-season', 'low season', 'opening hours']
                }
            }
        ];

        // Adicionar serviços comuns
        this.addCommonServices();
    }

    /**
     * Adiciona serviços comuns ao índice
     */
    addCommonServices() {
        const services = [
            {
                id: 'service-hospital-faro',
                type: 'service',
                title: 'Hospital de Faro',
                description: 'Hospital central de Faro',
                url: 'saude-onde-ir-agora.html#hospital-title',
                keywords: ['hospital', 'saúde', 'urgências', 'médico'],
                en: {
                    title: 'Faro Hospital',
                    description: 'Faro\'s central hospital',
                    keywords: ['hospital', 'health', 'a&e', 'emergency room', 'doctor']
                }
            },
            {
                id: 'service-centro-saude',
                type: 'service',
                title: 'Centro de Saúde de Faro',
                description: 'Centro de saúde principal',
                url: 'saude-onde-ir-agora.html#health-centers-title',
                keywords: ['centro saúde', 'consultas', 'médico família'],
                en: {
                    title: 'Faro Health Centre',
                    description: 'Main health centre',
                    keywords: ['health centre', 'health center', 'appointments', 'family doctor', 'gp']
                }
            },
            {
                id: 'service-agua',
                type: 'service',
                title: 'Água em Faro (FAGAR)',
                description: 'Falta de água, roturas, tarifa social e água da torneira',
                url: 'ambiente.html#agua',
                keywords: ['água', 'fagar', 'falta de água', 'rotura', 'esgoto', 'tarifa social', 'contador', 'torneira', 'furo'],
                en: {
                    title: 'Water in Faro (FAGAR)',
                    description: 'No water, burst pipes, social tariff and tap water',
                    keywords: ['water', 'fagar', 'no water', 'burst pipe', 'sewer', 'social tariff', 'meter', 'tap water', 'borehole']
                }
            },
            {
                id: 'service-animais',
                type: 'service',
                title: 'Animais: canil municipal, adoção e urgência',
                description: 'CROAF, animal perdido, adoção e veterinário 24 horas',
                url: 'viver-em-faro.html#animais',
                keywords: ['animais', 'cão', 'gato', 'canil', 'gatil', 'croaf', 'adoção', 'adotar', 'animal perdido', 'veterinário', 'urgência veterinária', 'microchip'],
                en: {
                    title: 'Pets: municipal shelter, adoption and emergencies',
                    description: 'CROAF shelter, lost pets, adoption and 24-hour vet',
                    keywords: ['pets', 'dog', 'cat', 'animal shelter', 'adoption', 'adopt', 'lost pet', 'vet', 'emergency vet', 'microchip']
                }
            },
            {
                id: 'service-participar',
                type: 'service',
                title: 'Participar: juntas, reuniões e Orçamento Participativo',
                description: 'Juntas de freguesia, reuniões da Câmara, OP Faro e voto de estrangeiros',
                url: 'viver-em-faro.html#participar',
                keywords: ['junta de freguesia', 'junta', 'freguesia', 'reunião de câmara', 'assembleia municipal', 'orçamento participativo', 'op faro', 'votar', 'recenseamento', 'eleições autárquicas', 'ocorrências'],
                en: {
                    title: 'Taking part: parish councils, meetings and participatory budget',
                    description: 'Parish councils, City Council meetings, OP Faro and voting as a foreign resident',
                    keywords: ['parish council', 'junta', 'council meeting', 'municipal assembly', 'participatory budget', 'vote', 'voting', 'electoral register', 'local elections', 'report an issue']
                }
            },
            {
                id: 'service-online',
                type: 'service',
                title: 'O que pode tratar online',
                description: 'Finanças, SNS 24, Segurança Social Direta, IMT e gov.pt',
                url: 'viver-em-faro.html#online',
                keywords: ['online', 'finanças', 'irs', 'sns 24', 'segurança social direta', 'imt', 'carta de condução', 'chave móvel digital', 'gov.pt'],
                en: {
                    title: 'What you can do online',
                    description: 'Tax portal, SNS 24, social security, driving licence and gov.pt',
                    keywords: ['online', 'tax', 'irs', 'sns 24', 'social security', 'driving licence', 'digital mobile key', 'gov.pt']
                }
            },
            {
                id: 'service-cuidadores',
                type: 'service',
                title: 'Apoio domiciliário e cuidadores informais',
                description: 'Refeições e apoio em casa (SAD) e Estatuto do Cuidador Informal',
                url: 'idosos.html#cuidadores',
                keywords: ['apoio domiciliário', 'sad', 'refeições ao domicílio', 'cuidador informal', 'cuidador', 'estatuto do cuidador', 'subsídio cuidador', 'idosos'],
                en: {
                    title: 'Home support and informal carers',
                    description: 'Meals and help at home (SAD) and informal carer status',
                    keywords: ['home support', 'home care', 'meals on wheels', 'informal carer', 'carer', 'caregiver', 'carer allowance', 'elderly']
                }
            },
            {
                id: 'service-saude-mental',
                type: 'service',
                title: 'Saúde mental e cuidados continuados',
                description: 'SNS 24 opção 4, linha 1411 e RNCCI',
                url: 'saude.html#saude-mental',
                keywords: ['saúde mental', 'psicólogo', 'psicologia', 'psiquiatria', 'ansiedade', 'depressão', 'suicídio', '1411', 'cuidados continuados', 'rncci'],
                en: {
                    title: 'Mental health and continuing care',
                    description: 'SNS 24 option 4, 1411 line and RNCCI',
                    keywords: ['mental health', 'psychologist', 'psychiatry', 'anxiety', 'depression', 'suicide', '1411', 'continuing care', 'rncci']
                }
            },
            {
                id: 'service-pragas',
                type: 'service',
                title: 'Pragas e maus cheiros',
                description: 'Ratos, baratas, mosquitos e cheiro a esgoto',
                url: 'problemas-frequentes.html#pragas',
                keywords: ['pragas', 'ratos', 'baratas', 'mosquitos', 'cheiro', 'mau cheiro', 'esgoto', 'sarjeta', 'desinfestação'],
                en: {
                    title: 'Pests and bad smells',
                    description: 'Rats, cockroaches, mosquitoes and sewage smells',
                    keywords: ['pests', 'rats', 'cockroaches', 'mosquitoes', 'smell', 'sewage smell', 'drain', 'pest control']
                }
            },
            {
                id: 'service-piscinas',
                type: 'service',
                title: 'Piscinas Municipais de Faro',
                description: 'Estado das piscinas municipais (fechadas)',
                url: 'lazer.html#piscinas',
                keywords: ['piscina', 'piscinas', 'piscinas municipais', 'natação', 'nadar'],
                en: {
                    title: 'Faro Municipal Swimming Pools',
                    description: 'Status of the municipal pools (closed)',
                    keywords: ['pool', 'swimming pool', 'municipal pool', 'swimming', 'swim']
                }
            },
            {
                id: 'service-camara-municipal',
                type: 'service',
                title: 'Câmara Municipal de Faro',
                description: 'Câmara Municipal',
                url: 'viver-em-faro.html#camara',
                keywords: ['câmara', 'municipal', 'prefeitura', 'documentos'],
                en: {
                    title: 'Faro City Council',
                    description: 'City Council',
                    keywords: ['city council', 'city hall', 'town hall', 'municipality', 'documents']
                }
            },
            {
                id: 'service-turismo',
                type: 'service',
                title: 'Posto de Turismo',
                description: 'Informações turísticas',
                url: 'lazer.html#turismo',
                keywords: ['turismo', 'informação', 'visitar', 'guia'],
                en: {
                    title: 'Tourist Office',
                    description: 'Tourist information',
                    keywords: ['tourism', 'tourist information', 'visit', 'guide']
                }
            }
        ];

        this.searchIndex.push(...services);
    }

    /**
     * Adiciona item ao índice de pesquisa
     * @param {Object} item - Item a adicionar
     */
    addToIndex(item) {
        if (!item.id || !item.title) {
            console.error('Item inválido para índice de pesquisa');
            return;
        }

        // Verificar se já existe
        const existingIndex = this.searchIndex.findIndex(i => i.id === item.id);
        if (existingIndex !== -1) {
            this.searchIndex[existingIndex] = item;
        } else {
            this.searchIndex.push(item);
        }
    }

    /**
     * Remove item do índice
     * @param {string} id - ID do item
     */
    removeFromIndex(id) {
        this.searchIndex = this.searchIndex.filter(item => item.id !== id);
    }

    /**
     * Pontuação de um conjunto de textos (título, descrição, keywords) para um termo
     * @param {Object} texts - Textos numa língua
     * @param {string} searchTerm - Termo já normalizado
     * @returns {number}
     */
    scoreTexts(texts, searchTerm) {
        let score = 0;

        // Título (peso 3), com bónus se for igual ao termo
        const title = normalizeText(texts.title);
        if (title.includes(searchTerm)) {
            score += 3;
            if (title === searchTerm) score += 5;
        }

        // Descrição (peso 2)
        if (texts.description && normalizeText(texts.description).includes(searchTerm)) {
            score += 2;
        }

        // Keywords (peso 2 cada)
        (texts.keywords || []).forEach(keyword => {
            if (normalizeText(keyword).includes(searchTerm)) score += 2;
        });

        return score;
    }

    /**
     * Pesquisa no índice, em português e inglês, sem distinguir acentos
     * @param {string} query - Termo de pesquisa
     * @param {string} lang - Língua em que os resultados são apresentados
     * @returns {Array} Resultados ordenados por relevância
     */
    search(query, lang = 'pt') {
        const searchTerm = normalizeText(query || '').trim();
        if (searchTerm.length < 2) {
            return [];
        }

        const results = [];

        this.searchIndex.forEach(item => {
            // A melhor das duas línguas, para não contar a dobrar palavras iguais em ambas
            let score = Math.max(
                this.scoreTexts(item, searchTerm),
                item.en ? this.scoreTexts(item.en, searchTerm) : 0
            );
            // Morada (peso 1): abaixo de qualquer correspondência no nome, tipo ou keywords
            if (item.address && normalizeText(item.address).includes(searchTerm)) score += 1;

            if (score > 0) {
                const { title, description, detail } = localize(item, lang);
                const shownDescription = description || detail;
                results.push({
                    ...item,
                    category: categoryOf(item),
                    title,
                    description: shownDescription,
                    score,
                    highlight: this.highlightMatch(title, searchTerm),
                    descriptionHighlight: shownDescription ? this.highlightMatch(shownDescription, searchTerm) : []
                });
            }
        });

        // Ordenar por score (maior primeiro)
        return results.sort((a, b) => b.score - a.score);
    }

    /**
     * Divide o texto em partes, assinalando as que correspondem ao termo (sem distinguir
     * maiúsculas nem acentos). Devolve dados e não HTML: quem apresenta cria os nós.
     * @param {string} text - Texto original
     * @param {string} searchTerm - Termo a destacar
     * @returns {Array<{text: string, match: boolean}>}
     */
    highlightMatch(text, searchTerm) {
        const term = normalizeText(searchTerm);
        if (!term) return [{ text, match: false }];

        // Texto normalizado e, para cada carácter dele, a posição no texto original
        let normalized = '';
        const positions = [];
        let offset = 0;
        for (const char of text) {
            const plain = normalizeText(char);
            for (let i = 0; i < plain.length; i++) positions.push(offset);
            normalized += plain;
            offset += char.length;
        }
        positions.push(text.length);

        const parts = [];
        let last = 0;
        let found = normalized.indexOf(term);
        while (found !== -1) {
            const start = positions[found];
            const end = positions[found + term.length];
            if (start > last) parts.push({ text: text.slice(last, start), match: false });
            if (end > start) parts.push({ text: text.slice(start, end), match: true });
            last = end;
            found = normalized.indexOf(term, found + term.length);
        }
        if (last < text.length) parts.push({ text: text.slice(last), match: false });
        return parts;
    }

    /**
     * Sugestões para um termo parcial: títulos e palavras-chave em que alguma palavra
     * começa pelo termo (primeiro os que começam pelo termo), sem repetir o próprio termo
     * @param {string} query - Termo parcial
     * @param {string} lang - Língua das sugestões
     * @returns {Array<string>} No máximo 5
     */
    getSuggestions(query, lang = 'pt') {
        const searchTerm = normalizeText(query || '').trim();
        if (!searchTerm) {
            return [];
        }

        const starts = new Map();
        const wordStarts = new Map();

        this.searchIndex.forEach(item => {
            const { title, keywords = [] } = localize(item, lang);
            [title, ...keywords].forEach(text => {
                const normalized = normalizeText(text);
                if (normalized === searchTerm) return;
                if (normalized.startsWith(searchTerm)) {
                    if (!starts.has(normalized)) starts.set(normalized, text);
                } else if (normalized.split(/[\s\-:,·]+/).some(word => word.startsWith(searchTerm))) {
                    if (!wordStarts.has(normalized)) wordStarts.set(normalized, text);
                }
            });
        });

        const byLength = (a, b) => a.length - b.length;
        return [
            ...[...starts.values()].sort(byLength),
            ...[...wordStarts.values()].filter(text => !starts.has(normalizeText(text))).sort(byLength)
        ].slice(0, 5);
    }

    /**
     * Pesquisas frequentes, para a caixa vazia e quando não há resultados
     * @param {string} lang
     * @returns {Array<string>}
     */
    getPopularSearches(lang = 'pt') {
        return POPULAR_SEARCHES[lang] || POPULAR_SEARCHES.pt;
    }
}

/**
 * Agrupa resultados por categoria. Os grupos vêm pela relevância do seu melhor resultado
 * (empate: ordem de CATEGORY_ORDER); dentro de cada grupo mantém-se a ordem recebida.
 * @param {Array} results - Resultados de search(), já ordenados
 * @returns {Array<{category: string, results: Array}>}
 */
function groupResults(results) {
    const groups = new Map();
    results.forEach(result => {
        const category = result.category || categoryOf(result);
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(result);
    });
    return [...groups.entries()]
        .map(([category, items]) => ({ category, results: items }))
        .sort((a, b) => (b.results[0].score - a.results[0].score)
            || (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)));
}

// Instância global
const searchManager = new SearchManager();

/**
 * Tradução da interface, com o português como recurso enquanto o JSON não carrega
 */
function t(key, fallback) {
    return window.i18n?.t(key) || fallback;
}

/**
 * Cria interface de pesquisa
 * @returns {HTMLElement}
 */
function createSearchInterface() {
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <div class="search-input-wrapper">
            <span class="search-icon" aria-hidden="true"><svg class="icon"><use href="#i-search"></use></svg></span>
            <input
                type="search"
                id="global-search-input"
                class="search-input"
                placeholder="Pesquisar páginas, serviços, locais..."
                aria-label="Campo de pesquisa global"
                data-i18n="search.placeholder"
                data-i18n-attr="placeholder"
                data-i18n2="search.input_label"
                data-i18n-attr2="aria-label"
                autocomplete="off"
                role="combobox"
                aria-expanded="false"
                aria-controls="search-results-listbox"
                aria-autocomplete="list"
            />
            <button type="button" id="search-clear-btn" class="search-clear-btn" title="Limpar pesquisa" aria-label="Limpar pesquisa" data-i18n="ui.clear_search" data-i18n-attr="title,aria-label" hidden>
                <svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg>
            </button>
        </div>
        <div id="search-results" class="search-results"></div>
        <div id="search-results-status" class="sr-only" aria-live="polite" aria-atomic="true"></div>
    `;

    return searchContainer;
}

/**
 * Cria um elemento com classe e texto
 */
function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

/**
 * Acrescenta texto a um elemento, com as partes que correspondem ao termo em <mark>
 */
function appendHighlighted(element, parts) {
    parts.forEach(({ text, match }) => {
        element.append(match ? createElement('mark', '', text) : text);
    });
}

function categoryLabel(category) {
    const [key, fallback] = CATEGORIES[category] || CATEGORIES.location;
    return t(key, fallback);
}

/**
 * Linha de sugestões: botões que preenchem a pesquisa com o termo
 */
function renderSuggestions(label, suggestions, onSuggestion) {
    const row = createElement('div', 'search-suggestions');
    row.append(createElement('span', 'search-suggestions-label', label));
    suggestions.forEach(text => {
        const button = createElement('button', 'search-suggestion', text);
        button.type = 'button';
        button.dataset.suggestion = text;
        if (onSuggestion) button.addEventListener('click', () => onSuggestion(text));
        row.append(button);
    });
    return row;
}

/**
 * Filtros por categoria ("Todos" + uma por grupo), com o número de resultados
 */
function renderFilters(groups, total, filter, onFilter) {
    const bar = createElement('div', 'search-filters');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('search.filters_label', 'Filtrar resultados'));

    const options = [{ category: 'all', label: t('search.filter_all', 'Todos'), count: total }]
        .concat(groups.map(group => ({
            category: group.category,
            label: categoryLabel(group.category),
            count: group.results.length
        })));

    options.forEach(({ category, label, count }) => {
        const button = createElement('button', 'search-filter');
        button.type = 'button';
        button.dataset.filter = category;
        button.setAttribute('aria-pressed', category === filter ? 'true' : 'false');
        button.append(label, ' ', createElement('span', 'search-filter-count', `(${count})`));
        if (onFilter) button.addEventListener('click', () => onFilter(category));
        bar.append(button);
    });
    return bar;
}

/**
 * Renderiza resultados de pesquisa: sugestões, filtros e resultados agrupados por categoria
 * @param {Array} results - Resultados de search()
 * @param {HTMLElement} container - Painel dos resultados
 * @param {HTMLElement} [statusEl] - Região aria-live para o número de resultados
 * @param {Object} [options]
 * @param {Array<string>} [options.suggestions] - Termos sugeridos para o termo atual
 * @param {Array<string>} [options.popular] - Pesquisas frequentes, mostradas sem resultados
 * @param {string} [options.filter='all'] - Categoria escolhida
 * @param {Function} [options.onFilter] - Chamada com a categoria escolhida
 * @param {Function} [options.onSuggestion] - Chamada com o termo sugerido escolhido
 * @returns {string} O filtro efetivamente aplicado ('all' se o pedido não tiver resultados)
 */
function renderSearchResults(results, container, statusEl, options = {}) {
    if (!container) return 'all';
    const { suggestions = [], popular = [], onFilter, onSuggestion } = options;
    const children = [];

    if (results.length === 0) {
        const noResults = t('errors.no_results', 'Nenhum resultado encontrado');
        const empty = createElement('div', 'search-no-results');
        empty.append(
            createElement('p', '', noResults),
            createElement('p', 'search-tip', t('errors.search_tip', 'Tente usar outras palavras-chave'))
        );
        children.push(empty);
        const tryInstead = suggestions.length ? suggestions : popular;
        if (tryInstead.length) children.push(renderSuggestions(t('search.try', 'Experimente:'), tryInstead, onSuggestion));
        container.replaceChildren(...children);
        container.classList.add('show');
        if (statusEl) statusEl.textContent = noResults;
        return 'all';
    }

    const groups = groupResults(results);
    const filter = options.filter && groups.some(group => group.category === options.filter) ? options.filter : 'all';
    const shownGroups = filter === 'all' ? groups : groups.filter(group => group.category === filter);

    if (suggestions.length) children.push(renderSuggestions(t('search.suggestions', 'Sugestões:'), suggestions, onSuggestion));
    if (groups.length > 1) children.push(renderFilters(groups, results.length, filter, onFilter));

    const listbox = createElement('div', 'search-results-listbox');
    listbox.id = 'search-results-listbox';
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('aria-label', t('search.results_label', 'Resultados da pesquisa'));

    let index = 0;
    shownGroups.forEach(group => {
        const groupEl = createElement('div', 'search-group');
        groupEl.setAttribute('role', 'group');
        const heading = createElement('div', 'search-group-title', categoryLabel(group.category));
        heading.id = `search-group-${group.category}`;
        groupEl.setAttribute('aria-labelledby', heading.id);

        const list = createElement('ul', 'search-results-list');
        list.setAttribute('role', 'none');
        group.results.forEach(result => {
            const item = createElement('li', 'search-result-item');
            item.id = `search-result-${index++}`;
            item.setAttribute('role', 'option');
            item.tabIndex = -1;
            item.dataset.url = result.url;

            const title = createElement('div', 'result-title');
            appendHighlighted(title, result.highlight);

            const content = createElement('div', 'result-content');
            content.append(title);
            if (result.description) {
                const description = createElement('div', 'result-description');
                appendHighlighted(description, result.descriptionHighlight?.length
                    ? result.descriptionHighlight
                    : [{ text: result.description, match: false }]);
                content.append(description);
            }
            item.append(content);
            list.append(item);
        });

        groupEl.append(heading, list);
        listbox.append(groupEl);
    });
    children.push(listbox);

    container.replaceChildren(...children);
    container.classList.add('show');

    if (statusEl) {
        const count = filter === 'all' ? results.length : shownGroups[0].results.length;
        statusEl.textContent = count === 1
            ? t('search.one_result', '1 resultado encontrado')
            : t('search.many_results', '{count} resultados encontrados').replace('{count}', count);
    }

    // Abrir a ficha do resultado
    container.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', function() {
            window.location.href = this.getAttribute('data-url');
        });

        // Navegação por teclado dentro de um resultado focado diretamente
        item.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                window.location.href = this.getAttribute('data-url');
            }
        });
    });

    return filter;
}

/**
 * Inicializa pesquisa global
 */
function initializeGlobalSearch() {
    const header = document.querySelector('header');
    if (!header) return;

    // Criar interface de pesquisa
    const searchInterface = createSearchInterface();
    // Se as traduções já tiverem carregado (JSON em cache), o i18n.js não volta a passar por aqui
    applyTranslations(searchInterface, { search: t('search'), ui: t('ui') });
    
    // No lugar reservado no cabeçalho (src/partials/header.html), que já ocupa o espaço da caixa
    // desde o primeiro desenho; sem ele, antes da navegação
    const slot = header.querySelector('#search-slot');
    const nav = header.querySelector('nav');
    if (slot) {
        slot.replaceWith(searchInterface);
    } else if (nav) {
        header.insertBefore(searchInterface, nav);
    } else {
        header.appendChild(searchInterface);
    }

    const searchInput = document.getElementById('global-search-input');
    const searchResults = document.getElementById('search-results');
    const searchStatus = document.getElementById('search-results-status');
    const clearBtn = document.getElementById('search-clear-btn');

    let searchTimeout;
    let activeFilter = 'all';

    const lang = () => window.i18n?.getCurrentLanguage();

    function setExpanded(expanded) {
        searchInput.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }

    function closeResults() {
        searchResults.classList.remove('show');
        searchInput.removeAttribute('aria-activedescendant');
        setExpanded(false);
    }

    function getOptions() {
        return Array.from(searchResults.querySelectorAll('.search-result-item'));
    }

    // Foco/seleção por teclado dentro da lista (padrão combobox + listbox)
    function focusOption(option) {
        if (!option) return;
        option.focus();
        searchInput.setAttribute('aria-activedescendant', option.id);
    }

    // Escolher uma sugestão: pesquisar já esse termo
    function chooseSuggestion(text) {
        searchInput.value = text;
        clearBtn.hidden = false;
        clearTimeout(searchTimeout);
        runSearch();
        searchInput.focus();
    }

    // Mudar de filtro mantém o foco no botão escolhido (a lista é refeita)
    function chooseFilter(category) {
        activeFilter = category;
        runSearch();
        searchResults.querySelector(`.search-filter[data-filter="${category}"]`)?.focus();
    }

    function runSearch() {
        const query = searchInput.value.trim();
        const results = searchManager.search(query, lang());
        const suggestions = searchManager.getSuggestions(query, lang()).slice(0, 4);
        activeFilter = renderSearchResults(results, searchResults, searchStatus, {
            suggestions,
            popular: searchManager.getPopularSearches(lang()),
            filter: activeFilter,
            onFilter: chooseFilter,
            onSuggestion: chooseSuggestion
        });
        setExpanded(true);
    }

    // Só sugestões: caixa vazia (pesquisas frequentes) ou uma letra (termos que começam por ela)
    function showSuggestionsOnly(query) {
        const suggestions = query
            ? searchManager.getSuggestions(query, lang())
            : searchManager.getPopularSearches(lang());
        if (suggestions.length === 0) {
            closeResults();
            return;
        }
        const label = query ? t('search.suggestions', 'Sugestões:') : t('search.popular', 'Pesquisas frequentes:');
        searchResults.replaceChildren(renderSuggestions(label, suggestions, chooseSuggestion));
        searchResults.classList.add('show');
        searchInput.removeAttribute('aria-activedescendant');
        setExpanded(false);
    }

    // Os locais chegam depois das páginas: atualizar a lista aberta, exceto se o
    // utilizador já estiver a percorrer os resultados (perderia o foco)
    async function loadPlaces() {
        if (searchManager.pendingSources.length === 0) return;
        await searchManager.loadPlaces();
        if (searchResults.classList.contains('show') && document.activeElement === searchInput
            && searchInput.value.trim().length >= 2) runSearch();
    }

    // Escolher um resultado da própria página não a recarrega: fechar a lista
    window.addEventListener('hashchange', closeResults);

    // Event listener para input
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const query = this.value.trim();
        activeFilter = 'all';
        loadPlaces();

        if (query.length < 2) {
            clearBtn.hidden = !query;
            if (searchStatus) searchStatus.textContent = '';
            showSuggestionsOnly(query);
            return;
        }

        clearBtn.hidden = false;

        // Debounce
        searchTimeout = setTimeout(runSearch, 300);
    });

    // Event listener para limpar
    clearBtn.addEventListener('click', function() {
        searchInput.value = '';
        closeResults();
        clearBtn.hidden = true;
        searchInput.focus();
    });

    // Navegação por teclado: Escape fecha, setas movem entre resultados
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            searchInput.value = '';
            closeResults();
            clearBtn.hidden = true;
            return;
        }

        if (!searchResults.classList.contains('show')) return;

        const options = getOptions();
        if (options.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusOption(options[0]);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            focusOption(options[options.length - 1]);
        }
    });

    // Dentro do painel: setas movem foco entre resultados, Escape volta ao campo de pesquisa
    searchResults.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeResults();
            searchInput.focus();
            return;
        }
        // Nos botões de sugestão/filtro as setas não mexem nos resultados
        if (!e.target.classList.contains('search-result-item')) return;

        const options = getOptions();
        const currentIndex = options.indexOf(e.target);

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusOption(options[Math.min(currentIndex + 1, options.length - 1)]);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentIndex <= 0) {
                searchInput.focus();
            } else {
                focusOption(options[currentIndex - 1]);
            }
        }
    });

    // Fechar resultados ao clicar fora. composedPath() e não contains(): uma sugestão ou um
    // filtro clicado já saiu do DOM (o painel é refeito) quando o clique chega aqui
    document.addEventListener('click', function(e) {
        if (!e.composedPath().includes(searchInterface)) {
            closeResults();
        }
    });

    // Ao focar no input: resultados anteriores ou, com a caixa vazia, pesquisas frequentes
    searchInput.addEventListener('focus', function() {
        loadPlaces();
        const query = this.value.trim();
        if (query.length >= 2 && searchResults.children.length > 0) {
            searchResults.classList.add('show');
            setExpanded(true);
        } else if (query.length < 2) {
            showSuggestionsOnly(query);
        }
    });
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    initializeGlobalSearch();
});

// Export para testes (o ficheiro já é carregado como type="module")
export { SearchManager, renderSearchResults, groupResults };
