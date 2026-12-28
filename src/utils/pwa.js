// Service Worker Registration and Offline Status Handler
// Este script deve ser incluído em todas as páginas
import { siteUrl } from './site-root.js';

// Registrar Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Resolve SW path against the current location so scope is correct
        try {
            const swUrl = new URL(siteUrl('sw.js'));
        navigator.serviceWorker
                .register(swUrl.href)
            .then((registration) => {
                console.log('✓ Service Worker registrado com sucesso:', registration.scope);
                
                // Verificar atualizações periodicamente (a cada 15 minutos)
                setInterval(() => {
                    registration.update();
                }, 900000); // A cada 15 minutos
                
                // Notificar usuário quando houver atualização
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            mostrarNotificacaoAtualizacao();
                        }
                    });
                });
            })
            .catch((error) => {
                console.error('✗ Falha ao registrar Service Worker:', error);
            });
        } catch (err) {
            console.error('✗ SW registration setup failed:', err);
        }
    });
}

// Monitorar status de conexão
let statusOfflineExibido = false;

window.addEventListener('online', () => {
    console.log('✓ Conexão restaurada');
    ocultarNotificacaoOffline();
    mostrarNotificacao(window.i18n?.t('offline.back_online') || 'Ligação restaurada', 'success');
});

window.addEventListener('offline', () => {
    console.log('✗ Sem conexão à internet');
    mostrarNotificacaoOffline();
});

// Verificar status inicial ao carregar a página
window.addEventListener('load', () => {
    if (!navigator.onLine) {
        mostrarNotificacaoOffline();
    }
});

// Página offline (offline.html): mostrar só as páginas que estão mesmo guardadas neste aparelho.
// O service worker guarda as essenciais na instalação e as outras quando são abertas com ligação;
// as restantes levariam outra vez a esta página. Sem a Cache API, a lista fica completa.
export async function marcarPaginasGuardadas(lista = document.getElementById('cached-pages-list')) {
    if (!lista || !('caches' in window)) return;
    await Promise.all(Array.from(lista.querySelectorAll('a[href]'), async (link) => {
        const guardada = await caches.match(link.href).catch(() => undefined);
        const item = link.closest('li');
        if (item) item.hidden = !guardada;
    }));
}
marcarPaginasGuardadas();

// Funções de notificação
function mostrarNotificacaoOffline() {
    if (statusOfflineExibido) return;
    
    // Criar elemento de notificação se não existir
    let notificacao = document.getElementById('offline-notification');
    if (!notificacao) {
        notificacao = document.createElement('div');
        notificacao.id = 'offline-notification';
        const conteudo = document.createElement('div');
        conteudo.className = 'offline-notification-content';
        const texto = document.createElement('span');
        texto.className = 'offline-text';
        texto.textContent = window.i18n?.t('offline.banner') || 'Está offline. Algumas funcionalidades estão limitadas.';
        conteudo.appendChild(texto);
        notificacao.appendChild(conteudo);
        document.body.appendChild(notificacao);
    }
    
    garantirEstilosNotificacoes();
    notificacao.style.display = 'block';
    statusOfflineExibido = true;
}

// Os estilos dos três avisos (sem rede, ligação restaurada, versão nova). Cada aviso chama esta
// função: antes só o aviso sem rede a chamava, e a barra «Há uma versão nova do site» aparecia
// sem estilos no fim da página (quem não tinha estado sem rede nunca a via).
function garantirEstilosNotificacoes() {
    if (!document.getElementById('offline-notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'offline-notification-styles';
        styles.textContent = `
            #offline-notification {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background-color: var(--warn-tint); color: var(--ink); border-bottom: 1px solid var(--warn);
                padding: 0.75rem;
                text-align: center;
                z-index: var(--z-toast);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
                animation: slideDown 0.3s ease-out;
            }
            
            .offline-notification-content {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
            }
            
            .offline-icon {
                font-size: 1.2rem;
            }
            
            .offline-text {
                font-weight: 500;
            }
            
            @keyframes slideDown {
                from {
                    transform: translateY(-100%);
                }
                to {
                    transform: translateY(0);
                }
            }
            
            @keyframes slideUp {
                from {
                    transform: translateY(0);
                }
                to {
                    transform: translateY(-100%);
                }
            }
            
            .notification-toast {
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                background-color: var(--ink); color: var(--paper);
                padding: 1rem 1.5rem;
                border-radius: var(--radius-sm);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: var(--z-toast);
                animation: fadeInUp 0.3s ease-out;
                max-width: 400px;
            }
            
            .notification-toast.error {
                background-color: var(--danger); color: #fff;
            }
            
            .notification-toast.warning {
                background-color: var(--warn); color: #fff;
            }
            
            .notification-toast.info {
                background-color: var(--ria); color: var(--paper);
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(1rem);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes fadeOut {
                from {
                    opacity: 1;
                }
                to {
                    opacity: 0;
                }
            }
            
            /* width: without it, left: 50% leaves the bar half the screen. The animation keeps
               translateX(-50%): with fadeInUp the bar slid in off-centre and then jumped */
            .update-notification {
                position: fixed;
                bottom: 2rem;
                left: 50%;
                transform: translateX(-50%);
                width: max-content;
                max-width: min(92vw, 28rem);
                background-color: var(--ink); color: var(--paper);
                padding: 1rem 1.5rem;
                border-radius: var(--radius-sm);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: var(--z-toast);
                display: flex;
                gap: 1rem;
                align-items: center;
                animation: fadeInUpCentered 0.3s ease-out;
            }

            /* Clear of the phone tab bar (src/partials/footer.html), like .notification in style.css */
            @media (max-width: 768px) {
                .update-notification,
                .notification-toast { bottom: calc(3.5rem + 2px + var(--space-4) + env(safe-area-inset-bottom, 0px)); }
            }

            @keyframes fadeInUpCentered {
                from {
                    opacity: 0;
                    transform: translate(-50%, 1rem);
                }
                to {
                    opacity: 1;
                    transform: translate(-50%, 0);
                }
            }
            
            .update-notification button {
                background-color: var(--paper); color: var(--ink);
                border: none;
                padding: 0.5rem 1rem;
                border-radius: var(--radius-sm);
                font-weight: 600;
                cursor: pointer;
                min-height: 2.75rem;
            }
        `;
        document.head.appendChild(styles);
    }
}

function ocultarNotificacaoOffline() {
    const notificacao = document.getElementById('offline-notification');
    if (notificacao) {
        notificacao.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => {
            notificacao.style.display = 'none';
        }, 300);
    }
    statusOfflineExibido = false;
}

export function mostrarNotificacao(mensagem, tipo = 'success') {
    garantirEstilosNotificacoes();
    const toast = document.createElement('div');
    toast.className = `notification-toast ${tipo}`;
    toast.textContent = mensagem;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            if (toast && toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 3000);
}

export function mostrarNotificacaoAtualizacao() {
    garantirEstilosNotificacoes();
    const notificacao = document.createElement('div');
    notificacao.className = 'update-notification';
    const texto = document.createElement('span');
    texto.textContent = window.i18n?.t('offline.update_available') || 'Há uma versão nova do site.';
    // Sem onclick="…": a CSP não permite JavaScript inline
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = window.i18n?.t('offline.update_now') || 'Atualizar agora';
    botao.addEventListener('click', atualizarPagina);
    notificacao.append(texto, botao);
    document.body.appendChild(notificacao);
}

function atualizarPagina() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then((registration) => {
            if (registration && registration.waiting) {
                registration.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            window.location.reload();
        });
    } else {
        window.location.reload();
    }
}

// Exportar funções para uso global
window.atualizarPagina = atualizarPagina;
