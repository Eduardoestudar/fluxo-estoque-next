# Checklist Exato - Supabase + Vercel

Use este passo a passo para colocar o Fluxo Estoque no ar com banco de dados real.

## 1. Criar o projeto no Supabase

1. Acesse [https://supabase.com](https://supabase.com).
2. Crie uma conta ou faça login.
3. Clique em **New project**.
4. Informe o nome do projeto, a senha do banco e a regiao.
5. Aguarde a criacao do banco.

## 2. Criar a tabela no banco

1. No painel do Supabase, abra **SQL Editor**.
2. Crie uma nova query.
3. Cole o conteudo do arquivo [supabase-schema.sql](supabase-schema.sql).
4. Execute a query.
5. Confirme se a tabela **products** foi criada em **Table Editor**.

## 3. Conferir as politicas de acesso

O arquivo SQL ja cria as politicas de leitura, insercao, atualizacao e exclusao.

Se quiser conferir manualmente, valide se existem estas policies:

- Allow read access to products
- Allow insert to products
- Allow update to products
- Allow delete to products

## 4. Obter as variaveis do Supabase

1. No Supabase, acesse **Project Settings**.
2. Entre em **API**.
3. Copie os valores abaixo:
   - **Project URL** -> `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 5. Configurar o ambiente local

1. No projeto Next.js, crie um arquivo `.env.local`.
2. Use o arquivo [.env.example](.env.example) como base.
3. Preencha assim:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima
```

4. Rode o projeto com `npm run dev`.
5. Teste cadastro, edicao, exclusao e busca.

## 6. Enviar o projeto para o GitHub

1. Crie um repositorio no GitHub.
2. Envie a pasta [fluxo-estoque-next](.) para esse repositorio.
3. Verifique se os arquivos principais estao comitados.

## 7. Publicar na Vercel

1. Acesse [https://vercel.com](https://vercel.com).
2. Faça login com a mesma conta do GitHub.
3. Clique em **Add New > Project**.
4. Importe o repositorio do Fluxo Estoque.
5. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Clique em **Deploy**.

## 8. Validar a publicacao

1. Abra a URL gerada pela Vercel.
2. Cadastre um produto.
3. Confirme se o registro aparece na tabela do Supabase.
4. Edite um item e confirme a atualizacao.
5. Exclua um item e confirme a remocao.

## 9. Resultado esperado

Se tudo estiver certo, a aplicacao vai funcionar assim:

- interface publicada na web pela Vercel;
- dados persistidos no Supabase;
- CRUD completo com CRUD de produtos;
- fallback com dados de exemplo apenas quando as variaveis de ambiente nao estiverem configuradas.

## 10. Ordem recomendada para executar

1. Criar projeto no Supabase.
2. Criar tabela e policies.
3. Configurar `.env.local`.
4. Testar localmente.
5. Subir no GitHub.
6. Publicar na Vercel.
7. Testar a URL final.