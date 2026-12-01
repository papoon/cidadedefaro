# Plano: apoios institucionais e financiamento

> Estado: **por aplicar**, à espera do primeiro apoio confirmado. Opção 2 de [MONETIZACAO.md](MONETIZACAO.md).

Um apoio institucional encaixa num guia de utilidade pública sem mexer na privacidade nem na missão. O site
continua **independente e não oficial**: o apoio aparece como "Apoiado por", nunca como se fosse o site da
entidade.

## Pré-requisito (o utilizador faz)

### 1. Medir primeiro
Uma candidatura sem números é fraca. Antes de contactar alguém, ter pelo menos 1 a 2 meses de dados do Google
Search Console e do [PLANO_CLOUDFLARE_ANALYTICS.md](PLANO_CLOUDFLARE_ANALYTICS.md): visitas por mês, páginas mais
vistas e proporção PT/EN.

### 2. Dossier de uma página (PT e EN)
- O que é: um guia gratuito, bilingue e offline (PWA) para viver em Faro e visitá-la.
- Utilidade pública: as páginas de saúde ("onde ir agora", farmácias), transportes, mobilidade e ambiente.
- Princípios: sem publicidade, sem tracking, acessível (WCAG), código aberto (ISC).
- Números de tráfego (ponto 1).
- O que se pede, em concreto (ponto 3), e o que a entidade ganha (divulgação de serviços públicos a residentes
  e visitantes, menção "Apoiado por").

### 3. Escolher o tipo de pedido
Nem todos os apoios precisam de ser em dinheiro. Por ordem de facilidade:
1. **Divulgação ou parceria de dados:** a entidade partilha o guia nos seus canais e dá acesso a dados abertos
   ou a validação de informação.
2. **Apoio em espécie:** domínio, alojamento, tradução, revisão de conteúdos.
3. **Apoio financeiro:** um valor anual fixo ou uma candidatura a um fundo.

### 4. Alvos

| Entidade | Pedido que faz sentido |
|---|---|
| Câmara Municipal de Faro | Divulgação, dados abertos (horários, serviços), pequeno apoio anual |
| Juntas de freguesia (Sé e São Pedro, Montenegro, etc.) | Divulgação local, informação de serviços da junta |
| Região de Turismo do Algarve | Divulgação a visitantes, conteúdo turístico validado |
| Universidade do Algarve | Parceria académica: estágios, projetos de alunos, validação de dados, utilizadores-teste |
| Portugal Inovação Social | Candidatura a instrumentos de financiamento social |
| Fundação Calouste Gulbenkian | Candidatura a programas de inovação social ou de inclusão digital |
| Algarve 2030 | Avisos regionais (transição digital, inclusão) |

- **Entidade jurídica:** muitos fundos só aceitam associações, cooperativas ou empresas, não pessoas
  singulares. É preciso decidir entre criar uma associação ou candidatar-se em parceria com uma entidade que já
  exista (por exemplo, um centro da UAlg ou uma associação local).
- **Contactos e prazos:** confirmar sempre nos sites oficiais de cada entidade, no momento do contacto. Os
  avisos de financiamento abrem e fecham. Não guardar aqui emails nem telefones pessoais.

### 5. Autorização e regras
- Pedir **por escrito** autorização para usar o nome e o logótipo, e as regras de marca (versões, cores, área
  de proteção).
- Combinar por escrito que o apoio **não dá controlo editorial** sobre o conteúdo.
- Ver a [Nota fiscal](MONETIZACAO.md#nota-fiscal): um apoio financeiro é rendimento.

## Alterações no site (quando houver apoio)

1. **`sobre-projeto.html`:** nova `<section class="about-section">` "Apoiado por", antes da secção "Contacto"
   (linha ~145, `about.contact_title`). Uma lista com o logótipo, o nome com link (`target="_blank"
   rel="noopener noreferrer"`) e o tipo de apoio de cada entidade.
2. **`src/partials/footer.html`** (opcional): uma linha `<p class="colophon-note" data-i18n="footer.supported_by">`
   em `.colophon-brand`, a seguir a `footer.unofficial`. Só texto e link, sem logótipo, para o rodapé não pesar.
3. **Logótipos** em `assets/apoios/` (pasta nova), em SVG ou PNG otimizado, com `alt` igual ao nome da entidade
   e `width`/`height` definidos. São imagens estáticas, sem scripts nem pixels de tracking. Ver se ficam legíveis
   em modo escuro e, se for preciso, usar a versão monocromática ou um fundo claro.
4. **Texto "não oficial"**, em `footer.unofficial`, `terms.service_highlight` e `privacy.controller_desc`:
   mantém-se e acrescenta "Apoiado por X, mas não é um site oficial de X." Se o apoio for além disso
   (co-gestão, conteúdo fornecido pela entidade), rever os termos a sério antes de publicar.
5. **`termos-condicoes.html`:** um parágrafo novo sobre apoios institucionais (`terms.institutional_support_p1`):
   o projeto mantém independência editorial e os apoios não influenciam o conteúdo nem a ordem da informação.
6. **i18n**, chaves novas em `assets/lang/pt.json` e `en.json`, com tradução EN a sério:
   - `about.supporters_title`: "Apoiado por" / "Supported by"
   - `about.supporters_intro`: "Estas entidades apoiam o projeto, que continua independente e não oficial." /
     "These organisations support the project, which remains independent and unofficial."
   - `footer.supported_by`: "Apoiado por {names}" / "Supported by {names}"
   - `terms.institutional_support_p1`
   - e a atualização de `footer.unofficial`, `terms.service_highlight` e `privacy.controller_desc` nas duas línguas
7. **Política de privacidade:** não muda. Só há imagens e links estáticos.
8. **`sw.js`:** não muda. As imagens entram pela cache em runtime. Se forem acrescentadas a `PRECACHE_URLS`,
   fazer bump de `CACHE_VERSION`.

## Verificação (quando aplicado)
- `docker exec cidadedefaro-dev sh -c "cd /app && npm run check && npm test && npm run build"`
- `npm run preview`:
  - a secção "Apoiado por" aparece em `sobre-projeto.html` e os logótipos carregam;
  - os logótipos ficam legíveis em modo escuro e a 360px;
  - trocar para EN e ver os textos traduzidos;
  - os links abrem o site da entidade num separador novo;
  - o texto "não oficial" continua visível no rodapé.
