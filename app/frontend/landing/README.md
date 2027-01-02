# ControlCash — Landing page

Landing page responsiva do ControlCash, em HTML, CSS e JavaScript puros.
Sem biblioteca, sem fonte externa, sem imagem externa: o celular do hero é
um mockup feito só com HTML/CSS.

## Como abrir

- **Jeito rápido:** clique duas vezes em `index.html`.
- **Jeito recomendado (Live Server):** abra a pasta no VS Code, instale a
  extensão *Live Server* e clique em "Go Live". Assim você vê cada ajuste
  na hora, inclusive no celular pela rede local.

## Onde trocar o link dos botões

Todos os botões **"Criar conta grátis"** apontam para uma única constante,
no topo do `app.js`:

```js
const APP_URL = "#"; // troque pela URL real do app
// ex.: const APP_URL = "https://app.controlcash.com.br/cadastro";
```

## Estrutura

```
controlcash-landing/
├── index.html   → textos, seções e SEO (title, meta, Open Graph, JSON-LD)
├── styles.css   → todo o visual; cores nas variáveis do :root, no topo
├── app.js       → APP_URL, animações de scroll, contadores, parallax
├── assets/      → coloque aqui a og-image.png (imagem de compartilhamento)
└── README.md
```

## Onde editar

- **Textos:** direto no `index.html`, cada seção está comentada
  (`<!-- HERO -->`, `<!-- PROBLEMA -->` etc.).
- **Cores:** variáveis no topo do `styles.css` (`--blue`, `--black`,
  `--blue-soft`...). Mudou ali, muda na página inteira.
- **Valores do celular do hero:** no `index.html`, dentro de
  `class="phone-screen"`. Os números animados usam `data-count="1842"` e a
  barra usa `data-bar="56"` (percentual).
- **Preços e FAQ:** seções `#precos` e `#faq` do `index.html`.
  Se mudar o FAQ, atualize também o JSON-LD `FAQPage` no `<head>`
  (é ele que o Google lê).

## Checklist antes de publicar

- [ ] Trocar `APP_URL` no `app.js` pela URL real de cadastro
- [ ] Trocar o domínio placeholder `controlcash.exemplo.com.br` no
      `<head>` (canonical, `og:url`, `og:image`)
- [ ] Criar `assets/og-image.png` (1200×630) — é a imagem que aparece
      ao compartilhar o link no WhatsApp/Instagram
- [ ] Criar as páginas de Privacidade e Termos e apontar os links do rodapé
- [ ] Conferir preços e textos de "em breve" (não prometer o que ainda
      não lançou)
- [ ] Testar no celular: hero, tabela comparativa e botões
- [ ] Depois de publicar: cadastrar o site no Google Search Console e
      enviar o sitemap

## Notas de design

- Tema **dark**: fundo preto quase puro (`#070709`), cards grafite,
  texto branco/cinza claro e azul (`#2b5cff`) como único acento —
  mesmas cores do app, com painel azul clarinho (`#dce9ff`) no saldo
  do mockup. Seções alternam preto e grafite (`#0d0d11`).
- Hero colada no topo, sob a navbar translúcida com blur (a navbar
  escurece ao rolar). Textos curtos e diretos, uma ideia por seção.
- Fonte do sistema (padrão Apple HIG), grade de espaçamento de 8px,
  alvos de toque de no mínimo 44px.
- Animações só com `transform`/`opacity`, via `IntersectionObserver`
  e `requestAnimationFrame`: reveal com stagger (delay pela variável
  `--d` no HTML), celular flutuando com parallax no mouse, brilho
  azul animado no hero, marquee sutil e contadores. Quem usa
  `prefers-reduced-motion` vê a página sem movimento.
