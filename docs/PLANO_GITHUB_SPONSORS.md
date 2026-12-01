# Plano: GitHub Sponsors ao lado do Buy Me a Coffee

> Estado: **por aplicar**, à espera de o perfil https://github.com/sponsors/papoon ficar ativo (até lá, o link dá 404). Opção 1 de [MONETIZACAO.md](MONETIZACAO.md).

O GitHub Sponsors (sem comissão) serve para o **apoio mensal**. O Buy Me a Coffee continua para doações pontuais de quem não tem conta GitHub.

## Pré-requisito (o utilizador faz)
1. github.com/sponsors → **Join the waitlist / Set up** para a conta `papoon`
2. Ligar o Stripe Connect (Portugal é suportado), preencher o perfil, os níveis (ex.: 2 €, 5 €, 10 €/mês) e o formulário fiscal (W-8BEN)
3. Esperar a aprovação e confirmar que https://github.com/sponsors/papoon abre

## Alterações
1. **`.github/FUNDING.yml`** (novo): `github: papoon` e `buy_me_a_coffee: faroformoso`. Mostra o botão "Sponsor" no repositório.
2. **`src/partials/footer.html`** (`.donation-container`): um segundo `<a class="donation-button">` para `https://github.com/sponsors/papoon` (`target="_blank" rel="noopener noreferrer"`), com um ícone novo `#i-heart` e o texto `footer.sponsor_button`.
   - Envolver os dois botões num wrapper flex com `gap`, para quebrarem bem em telemóvel.
3. **Ícone `i-heart`:** acrescentar um `<symbol>` em `src/partials/icons.html`, junto do `i-coffee`. Usar o mesmo traço/viewBox dos restantes.
4. **`assets/styles/style.css`** (perto de `.donation-button`, linha ~1509): estilo do wrapper (`display:flex; flex-wrap:wrap; gap: var(--space-2)`). O botão reutiliza `.donation-button` sem alterações.
5. **`sobre-projeto.html`** (cartão "Apoiar o Projeto", linha ~162): acrescentar um segundo link `about.contact_sponsor_link` ("Apoio mensal no GitHub Sponsors").
6. **`termos-condicoes.html`** `terms.donations_p2`: "plataformas de terceiros (como Buy Me a Coffee)" passa a "(como Buy Me a Coffee e GitHub Sponsors)".
7. **i18n**, chaves novas em `assets/lang/pt.json` e `en.json` com tradução EN a sério:
   - `footer.sponsor_button`: "Apoio mensal" / "Monthly support"
   - `ui.sponsor_aria_label`: "Apoiar o projeto mensalmente no GitHub Sponsors" / "Support the project monthly on GitHub Sponsors"
   - `about.contact_sponsor_link`: "Apoio mensal no GitHub Sponsors" / "Monthly support on GitHub Sponsors"
   - e a atualização de `terms.donations_p2` nas duas línguas
8. **Política de privacidade:** não muda. É só um link externo, sem scripts nem cookies no site.
9. **`sw.js`:** não muda, porque não há assets novos com caminho fixo.

## Verificação
- `docker exec cidadedefaro-dev sh -c "cd /app && npm run check && npm test && npm run build"`
- `grep -c "sponsors/papoon" dist/*.html` → 1 por página (rodapé) e 2 em `sobre-projeto.html`
- `npm run preview`:
  - os botões aparecem lado a lado no desktop e quebram de linha a 360px;
  - modo escuro e foco por teclado funcionam;
  - trocar para EN e ver os textos traduzidos;
  - o link abre o perfil, não um 404.
