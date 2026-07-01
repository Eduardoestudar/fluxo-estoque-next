Aplicacao web funcional para cadastro e controle de produtos com Next.js, Supabase e Vercel.

## Getting Started

## Funcionalidades

- Cadastro de produtos
- Edicao e exclusao
- Busca por nome ou categoria
- Indicadores de estoque
- Persistencia no Supabase

## Como executar localmente

1. Crie o arquivo `.env.local` com base em `.env.example`.
2. Configure as variaveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Rode `npm run dev`.
4. Abra `http://localhost:3000`.

## Banco de dados

Use o arquivo `supabase-schema.sql` para criar a tabela `products` no Supabase.

## Deploy na Vercel

1. Envie o projeto para um repositorio GitHub.
2. Importe o repositorio na Vercel.
3. Adicione as variaveis de ambiente da Supabase no painel da Vercel.
4. Faça o deploy.

## Observacao

Se as variaveis do Supabase nao estiverem configuradas, a tela usa dados de exemplo para demonstracao visual.
