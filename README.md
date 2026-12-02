# Photo Challenge Carretta 2026

Site mobile-first para o desafio de fotos da formatura. Frontend em React/Vite, hospedado no GitHub Pages, com Supabase para autenticação administrativa, banco de dados e armazenamento das imagens.

## Cronograma configurado

Data: **10/12/2026** (horário de Brasília — `America/Sao_Paulo`)

- 20h30 — Missão 1
- 21h00 — Missão 2
- 21h30 — Missão 3
- 22h00 — Missão 4
- 22h30 — Missão 5
- 23h00 — Missão 6
- 23h30 — Missão 7 (missão final)

A última missão é liberada às 23h30, conforme definido. Como esse também é o horário previsto de encerramento, ela pode funcionar como foto final/registro coletivo.

## 1. Criar o repositório no GitHub

Crie um repositório chamado `carretta-photo-challenge`. Envie todos os arquivos deste projeto para a raiz do repositório.

## 2. Criar o projeto Supabase

1. Crie um projeto em https://supabase.com/.
2. Abra **Project Settings → API** e copie a Project URL e a chave publishable (ou anon).
3. No GitHub, entre em **Settings → Secrets and variables → Actions** e crie:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. No seu computador, para testar localmente, copie `.env.example` para `.env.local` e preencha as mesmas variáveis.

## 3. Criar banco e buckets

No Supabase, abra **SQL Editor → New query**, cole e execute todo o conteúdo de `supabase/schema.sql`.

O script cria:
- tabela `photos` com status `pending`, `approved` ou `rejected`;
- tabela `admin_users`;
- bucket privado `pending-photos`;
- bucket público `approved-photos`;
- políticas para leitura pública somente das fotos aprovadas e leitura administrativa das pendentes.

## 4. Publicar as Edge Functions

Instale a CLI do Supabase e faça login/link no projeto. Na pasta do projeto:

```bash
supabase login
supabase link --project-ref SEU_PROJECT_REF
supabase functions deploy upload-photo
supabase functions deploy moderate-photo
```

Configure os secrets das funções (não os coloque no GitHub nem no frontend):

```bash
supabase secrets set SUPABASE_URL=https://SEU-PROJETO.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
```

A `SUPABASE_SERVICE_ROLE_KEY` fica somente no ambiente seguro das Edge Functions.

## 5. Criar o acesso de administração

1. No Supabase, abra **Authentication → Users** e adicione o e-mail da pessoa administradora.
2. Copie o UUID desse usuário.
3. No SQL Editor, execute (substitua o UUID):

```sql
insert into public.admin_users (user_id)
values ('COLE-AQUI-O-UUID-DO-USUARIO');
```

A senha é gerenciada pelo Supabase Auth. O painel administrativo fica em `https://SEU-USUARIO.github.io/carretta-photo-challenge/admin`.

## 6. GitHub Pages

O workflow `.github/workflows/deploy.yml` publica automaticamente quando houver push na branch `main`.

No GitHub, abra **Settings → Pages** e selecione **GitHub Actions** como fonte.

## 7. Personalizar as missões

Edite os textos no arquivo `src/data/challenges.ts`. O cronograma está em `src/data/schedule.ts`.

## Segurança e privacidade

- Não é solicitado nome, e-mail, turma ou cadastro de estudante.
- Fotos enviadas ficam pendentes até aprovação.
- A galeria pública mostra apenas fotos aprovadas.
- O upload valida tipo e tamanho no servidor (máximo de 8 MB).
- Não exponha a chave `service_role` no código do site.
- O site é um modelo inicial: teste upload, moderação e permissões com fotos de teste antes do evento.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

No Windows, copie `.env.example` manualmente para `.env.local`.
