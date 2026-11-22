# Plano: Cloudflare Web Analytics (modo beacon JS)

> Estado: **por aplicar.** Relacionado com a secção 4.4 de [FEATURES_RECOMENDADAS.md](FEATURES_RECOMENDADAS.md).

## Contexto

Hoje não há forma de saber quantas visitas o faroformoso.pt recebe. O GitHub Pages não dá estatísticas e o site
não tem analytics. O Cloudflare Web Analytics não usa cookies nem armazenamento no dispositivo, por isso
**não precisa de banner de cookies**. Mas a Cloudflare recebe o IP e o user-agent de cada pedido, e isso tem de
estar declarado na política de privacidade.

A política diz hoje "nem ferramentas de análise". **O código e os textos legais têm de mudar no mesmo commit**,
para a política nunca ficar a dizer algo falso.

Modo escolhido: **beacon JS**. O DNS fica no sítio onde está e a Cloudflare só recebe o pedido de medição. O modo
proxy (DNS na Cloudflare) passaria todo o tráfego pela Cloudflare e obrigaria a declará-la como CDN/alojamento.

## Pré-requisito (no dashboard da Cloudflare)

Cloudflare → **Web Analytics** → **Add a site** → `faroformoso.pt` → copiar o **token** do snippet.
O token é público por natureza, por isso pode ir no HTML.

## Alterações

### 1. Script: `src/partials/scripts-common.html`

Acrescentar no fim:

```html
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "<TOKEN>"}'></script>
```

- As 25 páginas incluem `<%- scriptsCommon %>`, por isso nenhuma página precisa de alteração manual.
- O URL é absoluto e externo, por isso o Vite deixa-o intacto. Confirmar no `dist/*.html` depois do build.

### 2. CSP nas 25 páginas `*.html`

Cada página tem a sua própria `<meta http-equiv="Content-Security-Policy">`:

- `script-src 'self' 'unsafe-inline'` → acrescentar `https://static.cloudflareinsights.com`
- `connect-src 'self' …` → acrescentar `https://cloudflareinsights.com` (é para onde o beacon faz o POST `/cdn-cgi/rum`)

A substituição é a mesma em todos os ficheiros. Atenção a `index.html` e `lazer.html`, que já têm
`https://api.open-meteo.com` no `connect-src`.

### 3. `sw.js`

- Junto do ramo `url.hostname === 'overpass-api.de' || url.hostname === 'api.ipma.pt'`, acrescentar
  `static.cloudflareinsights.com` e `cloudflareinsights.com` como passthrough com `fetch(request)`.
  Sem este ramo, o `beacon.min.js` cai na estratégia "Network First" por omissão e fica guardado em cache.
  O POST de medição já é ignorado pelo SW (só trata `GET`).
- Subir `CACHE_VERSION` para a versão seguinte (atualmente `v14` → `v15`).

### 4. Textos legais: `assets/lang/pt.json` + `assets/lang/en.json` + texto de fallback em `politica-privacidade.html`

Traduções EN a sério, não copiadas do PT.

| Chave | Alteração |
|---|---|
| `privacy.cookies_desc` | Retirar "nem ferramentas de análise". Passa a dizer que se usa só estatística de visitas agregada, sem cookies, via Cloudflare Web Analytics. |
| `privacy.external_apis_analytics` (**nova**) | Novo `<li>` a seguir a `external_apis_hosting`: "**Cloudflare Web Analytics (Cloudflare, Inc., EUA):** conta visitas de forma agregada (página, referrer, país, tipo de navegador). Não usa cookies nem armazenamento no dispositivo e, segundo a Cloudflare, não guarda o endereço IP. Bloqueadores de conteúdo impedem esta medição." |
| `privacy.legal_basis_item1` | Incluir a "medição agregada de audiência" no interesse legítimo (art. 6.º, n.º 1, alínea f). |
| `privacy.transfers_desc` | Acrescentar a Cloudflare a GitHub/Google (EUA, Quadro de Proteção de Dados UE-EUA). |
| `privacy.last_updated` | Atualizar a data. |

Mantêm-se: `no_personal_item5` ("Cookies de rastreamento ou publicidade") e os textos "sem tracking"
(`closing_description`, `mission`). Estatística agregada sem cookies não é rastreio individual.

## Verificação

1. `docker exec cidadedefaro-dev sh -c "cd /app && npm run check && npm test && npm run build"`
2. `grep -l cloudflareinsights dist/*.html | wc -l` → 25, e `grep -L "static.cloudflareinsights.com" dist/*.html` não devolve nada.
3. `npm run preview` → abrir uma página e ver no DevTools:
   - o `beacon.min.js` carrega;
   - o POST a `cloudflareinsights.com/cdn-cgi/rum` devolve 204;
   - não há erros de CSP na consola;
   - o beacon não aparece em Application → Cache Storage.
4. Depois do deploy, confirmar as visitas no dashboard da Cloudflare (pode levar de minutos a algumas horas).
5. Ler a política de privacidade em PT e EN no browser.

## Commit

Um commit só, com o código e a política juntos, para nunca ficarem desalinhados.
