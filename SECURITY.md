# Segurança / Security

*English below.*

## Reportar uma vulnerabilidade

Se encontrar uma falha de segurança no Faro Formoso, **não abra uma issue pública**. Use um destes canais privados:

1. **GitHub**: [Report a vulnerability](https://github.com/papoon/cidadedefaro/security/advisories/new) (aviso de segurança privado)
2. **Email**: [info@faroformoso.pt](mailto:info@faroformoso.pt), com «Segurança» no assunto

Se puder, indique a página ou o ficheiro afetado, os passos para reproduzir e o impacto que espera. O projeto é mantido por voluntários: respondemos assim que possível, sem prazo garantido, e damos crédito a quem reportar, se o desejar.

## Âmbito

- O site [faroformoso.pt](https://faroformoso.pt) (incluindo `/en/`) e o código deste repositório.
- O site é estático, sem servidor nem contas: favoritos e preferências ficam só no dispositivo de cada pessoa (ver a [política de privacidade](https://faroformoso.pt/politica-privacidade.html)).
- Fora do âmbito: os serviços externos que o site usa (GitHub Pages, OpenStreetMap e Overpass, IPMA, Open-Meteo). Reporte-os diretamente a quem os gere.
- Já conhecido: o GitHub Pages não deixa definir cabeçalhos HTTP como `Strict-Transport-Security`, `Content-Security-Policy: frame-ancestors` ou `Permissions-Policy`. A CSP vai numa `<meta>` em cada página, e a proteção contra molduras (clickjacking) é feita em `src/utils/frame-guard.js`.

## Versões suportadas

Só a versão publicada em faroformoso.pt (ramo `main`).

---

## Reporting a vulnerability

If you find a security issue in Faro Formoso, **please do not open a public issue**. Report it privately:

1. **GitHub**: [Report a vulnerability](https://github.com/papoon/cidadedefaro/security/advisories/new) (private security advisory)
2. **Email**: [info@faroformoso.pt](mailto:info@faroformoso.pt), with "Security" in the subject

If you can, include the affected page or file, steps to reproduce and the expected impact. This is a volunteer-run project: we reply as soon as we can (no guaranteed timeline) and credit reporters who want to be credited.

## Scope

- The [faroformoso.pt](https://faroformoso.pt) website (including `/en/`) and the code in this repository.
- The site is static, with no server and no accounts: favourites and preferences stay on each person's device (see the [privacy policy](https://faroformoso.pt/en/politica-privacidade.html)).
- Out of scope: the external services the site uses (GitHub Pages, OpenStreetMap and Overpass, IPMA, Open-Meteo). Please report those to their operators.
- Already known: GitHub Pages does not allow setting HTTP headers such as `Strict-Transport-Security`, `Content-Security-Policy: frame-ancestors` or `Permissions-Policy`. The CSP is a `<meta>` tag on each page, and framing (clickjacking) protection is done in `src/utils/frame-guard.js`.

## Supported versions

Only the version live at faroformoso.pt (`main` branch).
