// saude-mapa.js - Mapa da página de saúde (saude.html): hospital, centros de saúde e farmácias.
// Era um <script> inline: a CSP do site não permite scripts inline (ver scripts/check-content.mjs).

import L from '../vendor/leaflet.js';
import { initializeFarmaciasSection, getFarmaciasParaMapa } from '../data/farmacias.js';

// Coordenadas dos serviços de saúde em Faro (as farmácias vêm de assets/data/farmacias.json)
const SERVICOS_SAUDE_FIXOS = [
    {
        nome: 'Hospital de Faro',
        coordenadas: [37.0247, -7.9288],
        tipo: 'hospital',
        descricao: 'ULS Algarve - Urgências 24h'
    },
    {
        nome: 'Centro de Saúde de Faro',
        coordenadas: [37.0274, -7.9374],
        tipo: 'centro',
        descricao: 'USF Al-Gharb, Farol, Golfinho e Ossónoba'
    },
    {
        nome: 'USF Ria Formosa',
        coordenadas: [37.0180, -7.9320],
        tipo: 'centro',
        descricao: 'Unidade de Saúde Familiar'
    },
    {
        nome: 'USF Ria Formosa – Polo Montenegro',
        coordenadas: [37.0341, -7.9558],
        tipo: 'centro',
        descricao: 'Unidade de Saúde Familiar'
    }
];

// iconId = sprite id (src/partials/icons.html); cor = token CSS. Valores fixos, nunca dados.
const icone = (cor, iconId) => L.divIcon({
    html: `<span class="map-pin" style="--pin: ${cor}"><svg class="icon" aria-hidden="true"><use href="#${iconId}"></use></svg></span>`,
    className: 'map-pin-wrap',
    iconSize: [32, 32]
});

async function iniciar() {
    // Carregar farmácias dinamicamente
    const farmacias = await initializeFarmaciasSection();

    if (!document.getElementById('mapa-saude')) {
        console.error('Elemento do mapa não encontrado');
        return;
    }

    try {
        // Criar mapa centrado em Faro
        const mapa = L.map('mapa-saude').setView([37.0194, -7.9322], 14);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" data-i18n="saude.openstreetmap">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 10
        }).addTo(mapa);

        const icones = {
            hospital: icone('var(--danger)', 'i-health'),
            centro: icone('var(--ria)', 'i-home'),
            farmacia: icone('var(--ok)', 'i-pill')
        };

        // Combinar serviços fixos com farmácias carregadas do JSON
        const servicosSaude = farmacias && farmacias.length > 0
            ? [...SERVICOS_SAUDE_FIXOS, ...getFarmaciasParaMapa(farmacias)]
            : SERVICOS_SAUDE_FIXOS;

        servicosSaude.forEach((servico) => {
            const marcador = L.marker(servico.coordenadas, { icon: icones[servico.tipo] || icones.centro, title: servico.nome }).addTo(mapa);

            // Popup construído com DOM (os nomes vêm de dados: nunca innerHTML)
            const popup = document.createElement('div');
            popup.style.textAlign = 'center';
            const nome = document.createElement('strong');
            nome.textContent = servico.nome;
            popup.append(nome, document.createElement('br'), document.createTextNode(servico.descricao || ''));
            marcador.bindPopup(popup);
        });

        console.log('Mapa de saúde inicializado com sucesso');
    } catch (erro) {
        console.error('Erro ao inicializar o mapa:', erro);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
} else {
    iniciar();
}
