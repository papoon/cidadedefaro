// demo-alertas.js - Botões da página de demonstração do sistema de alertas (demo-alertas.html).
// Era um <script> inline com onclick="…": a CSP do site não permite JavaScript inline.

const EXEMPLOS = {
    info: () => ({
        id: 'demo-info-' + Date.now(),
        type: 'info',
        title: 'Alerta Informativo',
        message: 'Este é um alerta informativo para comunicar informações gerais aos utilizadores.',
        persistent: false
    }),
    warning: () => ({
        id: 'demo-warning-' + Date.now(),
        type: 'warning',
        title: 'Aviso Importante',
        message: 'Atenção: Os horários de autocarros foram alterados durante o mês de Agosto. Ver mais detalhes na página de transportes.',
        persistent: false
    }),
    event: () => ({
        id: 'demo-event',
        type: 'event',
        title: 'Festival de Verão em Faro',
        message: 'Não perca o Festival de Verão de 15 a 20 de Julho! Música, gastronomia e muita animação. Mais informações na página de lazer.',
        persistent: true
    }),
    success: () => ({
        id: 'demo-success-' + Date.now(),
        type: 'success',
        message: 'Operação concluída com sucesso! Os seus dados foram guardados.',
        autoDismiss: 5000
    }),
    important: () => ({
        id: 'demo-important',
        type: 'important',
        title: 'Alerta Crítico',
        message: 'Estrada para a Praia de Faro temporariamente fechada devido a obras. Utilize rotas alternativas.',
        persistent: true
    })
};

const ACOES = {
    'dismiss-all': () => window.localAlerts?.dismissAll(),
    'clear-dismissed': () => {
        window.localAlerts?.clearDismissed();
        alert('Histórico de alertas dispensados foi limpo. Alertas podem aparecer novamente.');
    }
};

function init() {
    document.querySelectorAll('[data-demo-alert]').forEach((botao) => {
        const tipo = botao.dataset.demoAlert;
        if (Object.hasOwn(EXEMPLOS, tipo)) botao.addEventListener('click', () => window.localAlerts?.show(EXEMPLOS[tipo]()));
    });
    document.querySelectorAll('[data-demo-action]').forEach((botao) => {
        const acao = botao.dataset.demoAction;
        if (Object.hasOwn(ACOES, acao)) botao.addEventListener('click', ACOES[acao]);
    });

    // Alerta de boas-vindas ao abrir a página
    setTimeout(() => {
        window.localAlerts?.show({
            id: 'welcome-demo',
            type: 'info',
            title: 'Bem-vindo à Demo!',
            message: 'Experimente os diferentes tipos de alertas clicando nos botões abaixo. Este alerta fecha automaticamente em 8 segundos.',
            autoDismiss: 8000
        });
    }, 500);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
