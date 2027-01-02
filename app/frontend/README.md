# ControlCash — front-end completo

Fluxo do usuário: **landing page → login → app**.

```
controlcash-frontend/
├── landing/   # página pública (HTML/CSS/JS estático, dark)
└── app/       # aplicativo (React + Vite + TypeScript)
```

## Como rodar localmente

1. Suba o backend Spring em `http://localhost:8080`.
2. Landing: abra `landing/index.html` com o Live Server (ou qualquer
   servidor estático). Os botões "Criar conta grátis" apontam para
   `http://localhost:5173/login?mode=cadastro` (constante `APP_URL`
   em `landing/app.js` — troque pelo domínio real ao publicar).
3. App:
   ```bash
   cd app
   npm install
   npm run dev
   ```
   Abre em `http://localhost:5173`. Essa origem já está liberada no
   CORS atual do backend, junto com a 5502.

## Fluxo

- `/login` — hero com a imagem das dunas e folhas que sobem:
  entrar, criar conta, código de 6 dígitos, esqueci a senha,
  nova senha. `?mode=cadastro` já abre na folha de cadastro
  (é para onde a landing manda).
- Login ou cadastro confirmado → `/dashboard`.
- Quem já tem sessão e abre `/login` é mandado direto ao app;
  quem não tem sessão e tenta abrir o app volta para o login
  (checagem via `GET /auth/me`).

## Estrutura do app (por funcionalidade)

```
app/src/
├── app/        # rotas, providers e layout (barra de navegação)
├── shared/     # design system, cliente de API, formatação, tokens
└── features/   # auth, dashboard, transactions, installments,
                # subscriptions, simulator, analysis, investments, settings
```

Cada funcionalidade guarda suas chamadas de API tipadas
(`api.ts`), componentes e páginas na própria pasta. Só vai para
`shared/` o que duas ou mais funcionalidades usam.

## Contrato com o backend (conferido em 02/01/2027)

- Auth: `POST /auth/register`, `POST /otp/verify`, `POST /auth/login`,
  `POST /auth/forgot-password`, `POST /auth/reset-password`,
  `POST /auth/logout`, `GET /auth/me` (retorna só `{ name }`;
  sem sessão responde 403).
- Transações: `GET/POST /transactions`, `PUT/DELETE /transactions/{id}`,
  `GET /transactions/summary?month=&year=`.
- Sessão em cookie `access_token` httpOnly: toda chamada usa
  `credentials: "include"` (centralizado em
  `app/src/shared/lib/apiClient.ts`).
- Erros no formato `{ status, error, message, timestamp }`; a
  mensagem exibida vem de `message`.

## O que já funciona e o que é reserva

- Funcionando: login/cadastro/OTP/recuperação, dashboard com
  resumo do mês, lançamentos com criar/editar/excluir,
  configurações com sair, barra que reduz ao rolar.
- Reserva na estrutura (tela "em breve", rota pronta): parcelas,
  assinaturas, simulador, análise e investimentos — entram nas
  versões seguintes, cada uma na sua pasta.

## Publicação (resumo)

- Landing: qualquer hospedagem estática no domínio principal.
- App: `npm run build` gera `app/dist/`; sirva num subdomínio
  (ex.: `app.seudominio.com.br`) com fallback de SPA para
  `index.html`, e defina `VITE_API_BASE_URL` com a URL da API.
- Backend em produção: liberar a origem do app em
  `app.cors.allowed-origins` e ligar `app.cookie.secure=true`.
