# Plano: backend mínimo e gratuito para o Faro Formoso

Estado: **proposta** (21 dezembro 2026). Nada implementado.

## Contexto

O site é 100% estático (GitHub Pages) e isso funciona bem: rápido, offline e sem custos. Faltam três coisas
que um site estático não faz sozinho: atualizar dados automaticamente, receber mensagens dos visitantes e
enviar notificações com a app fechada. (Contas de utilizador ficam de fora, por escolha.)

**Recomendação: não migrar.** O site fica no GitHub Pages e acrescentam-se duas peças pequenas:

| Peça | Faz | Custo |
|---|---|---|
| **GitHub Actions agendadas** | Verificar dados; enviar as notificações | 0 € (o repositório é público) |
| **Um Cloudflare Worker + D1** | Guardar mensagens e subscrições push | 0 € (plano Free) |

Limites Free: Worker 100 000 pedidos/dia e 10 ms de CPU por pedido; D1 100 000 linhas escritas/dia e 5 GB.
Acima do limite os pedidos falham, não são cobrados. Se o Worker cair, o site continua a funcionar.

- O Worker usa o endereço `*.workers.dev`: o DNS de `faroformoso.pt` não está na Cloudflare e **não precisa de mudar**.
- As notificações são enviadas pela Action e não pelo Worker, porque o plano Free só permite 50 pedidos
  externos por execução e 10 ms de CPU (a cifra Web Push gasta CPU).

## Fase 1 — Dados verificados automaticamente (sem conta nova)

Novo `.github/workflows/atualizar-dados.yml` (semanal + `workflow_dispatch`), que corre `scripts/verificar-fontes.mjs`:
- **Farmácias, restaurantes, hotéis:** compara `assets/data/*.json` com o OpenStreetMap (Overpass) e lista diferenças.
- **Barcos:** deteta mudança do PDF oficial (URL em `barcos.json` → `source.url`) por hash e avisa quando `year` deixa de ser o atual.
- **Resultado:** cria ou atualiza uma única issue. Não altera os JSON, porque são dados verificados à mão.
- **Autocarros:** quando [PLANO_AUTOCARROS_GTFS.md](PLANO_AUTOCARROS_GTFS.md) avançar (falta a licença), o conversor entra aqui e abre um PR.
  Um push com `GITHUB_TOKEN` não dispara o deploy; o merge manual do PR dispara.

## Fase 2 — Worker e formulário de contacto

Nova pasta `worker/` com `package.json` próprio (o `npm ci` do site não muda):
- `src/index.js`, em JS simples e sem framework; `schema.sql`; `wrangler.toml`.
- `POST /contact`: valida tamanhos, verifica o Turnstile (anti-spam) no servidor e grava em `messages`
  (tipo, texto, página, email **opcional**, data). Não guarda IP.
- CORS só para `https://faroformoso.pt` (e localhost em desenvolvimento).
- Mensagens apagadas ao fim de 12 meses por um Cron Trigger do Worker.

No site:
- Nova página `contacto.html`, seguindo o design system em `.claude/skills/ui-modernization.md`. Precisa de:
  `scripts/pages.mjs`, navegação, `sitemap.xml` (PT + `/en/`), hreflang, `sw.js` + `CACHE_VERSION`, chaves em `pt.json` e `en.json`.
- `src/ui/contacto.js` (só nesta página), com `mailto:info@faroformoso.pt` como alternativa se o envio falhar.
- CSP só nesta página: `challenges.cloudflare.com` em `script-src` e `frame-src`, e o Worker em `connect-src`.
- `src/utils/api.js` com o endereço do Worker num só sítio.

**Ler as mensagens:** na consola D1 da Cloudflare. A Action diária cria uma issue só com o **número** de
mensagens novas; o conteúdo nunca vai para o GitHub, porque o repositório é público.

## Fase 3 — Notificações push reais

- **Worker:** `POST /subscribe` e `POST /unsubscribe` (endpoint, chaves, língua). Só aceita endpoints dos serviços
  push conhecidos (Google, Mozilla, Apple, Microsoft). Rotas `/admin/*` protegidas por token: listar
  subscrições, registar alertas enviados e apagar subscrições expiradas (404/410).
- **Envio:** `.github/workflows/enviar-push.yml` a cada 30 min corre `worker/scripts/enviar-push.mjs` com o pacote `web-push`. Envia:
  - avisos IPMA **laranja e vermelhos** para Faro;
  - alertas de `alertas.json` com `active`, `notify: true` e não expirados.
  - Cada `id` só é enviado uma vez (tabela `sent`). Os logs não mostram endpoints.
- **Reutilizar** `selectFaroWarnings` e `toAlert` de `src/data/avisos-ipma.js`. O arranque no fim do ficheiro usa
  `document`, por isso passa a correr só se `typeof document !== 'undefined'`.
- **`src/utils/push-notifications.js`:** o botão do sino passa a chamar `pushManager.subscribe` e regista no Worker;
  ao desligar, cancela. Com push ativo, `checkNewAlerts` e o `periodicsync` não notificam, para não duplicar.
  Se a subscrição falhar, fica o comportamento atual. Quem já tinha o sino ligado é subscrito na visita seguinte.
- **`sw.js`:** handler `push` que mostra a notificação com `tag` = id do alerta; subir `CACHE_VERSION`.
- **CSP:** o endereço do Worker em `connect-src` de todas as páginas, porque o sino aparece em todas.

Limitações a documentar: as Actions agendadas podem atrasar-se, portanto isto **não substitui avisos de
emergência**; no iPhone só funciona com a app instalada no ecrã principal; o GitHub desativa os
agendamentos após 60 dias sem atividade no repositório (reativa-se com um clique).

## Privacidade e documentação

- Antes de publicar as fases 2 e 3, atualizar `politica-privacidade.html` (PT/EN): o que se guarda, para quê, prazos,
  Cloudflare como subcontratante, transferências e como pedir a eliminação.
- Atualizar "sem backend" em `README.md`, `.claude/CLAUDE.md` e `docs/ALERTAS.md`: o site continua estático e tem de
  funcionar sem o Worker.

## O que só o utilizador pode fazer

1. Criar a conta Cloudflare (Free), a base D1 e o widget Turnstile.
2. Correr `wrangler login` e publicar o Worker (manual no início, sem CI).
3. Guardar os segredos. No GitHub: `VAPID_PRIVATE_KEY`, `ADMIN_TOKEN`. No Worker: `TURNSTILE_SECRET`, `ADMIN_TOKEN`.

## Ordem

Cada fase é publicada e útil por si: 1 → 2 → 3. Pode parar-se em qualquer uma.

## Verificação

- **Sempre**, no container: `npm ci`, `npm run check`, `npm test`, `npm run build`.
- **Fase 1:** testes da comparação com respostas Overpass guardadas; correr com `workflow_dispatch` e ver a issue.
- **Fase 2:** `wrangler dev` com D1 local e chaves de teste do Turnstile. Testar envio válido, token inválido, texto
  demasiado longo e origem errada. Com o Worker desligado, a página mostra o email.
- **Fase 3:** testes da seleção de alertas e de "não enviar duas vezes"; modo `--dry-run` no script. Teste real em
  Chrome/Android e iPhone com a PWA instalada: subscrever, fechar a app, receber uma vez, desligar, não receber.
- **Falhas:** com o Worker bloqueado, todas as páginas existentes funcionam como hoje.
