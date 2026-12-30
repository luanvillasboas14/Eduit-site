### 2026-12-30 - Blog no Postgres do site, fora do Supabase

- **Decisão:** O blog passa a vir de `/api/blog`, servido pelo Express a partir da tabela `blog_posts` do Postgres `site_anhanguera`, o mesmo banco dos cursos. Na primeira subida o servidor cria a tabela e carrega `server/blog-seed.json` (229 posts copiados do Supabase em 2026-12-30). As capas que estavam no Storage do Supabase foram baixadas para `public/blog-imagens/`.
- **Contexto:** O projeto Supabase do blog foi pausado e o blog ficou vazio, porque o front lia o Supabase direto do navegador e escondia o erro.
- **Alternativas descartadas:** Levar para o Supabase `cruzeiro_csv` (guarda dados de alunos e exigiria uma chave pública no site). Manter os posts só num JSON no código (cada post novo exigiria deploy).
- **Quem escreve:** o Subir Blog do painel (mfpi1209/dcz-crm-sync, `routes/blog_posts.py`) grava em `blog_posts` pela conexão `SITE_EDUIT_DB_*`. Capa enviada pelo painel vai para `blog_imagens` (bytea) e o site entrega em `/api/blog/imagem/<arquivo>` com cache longo. O site só lê.
- **Carga única:** a semente entra uma vez só, marcada em `blog_seed` (versão `2026-12-30-supabase`), para não trazer de volta post apagado no painel. Subir o site antes do painel: é o site que cria as tabelas.
- **Impacto:** Some `/api/site-config` e as variáveis `VITE_SUPABASE_*`. O que for gravado no Supabase não aparece mais no site. Lista e post com cache de 60 s. As imagens dos posts antigos ainda vêm de `static.wixstatic.com`.

### 2026-12-02 - Polos Vila Gustavo, São Mateus e Cidade Ademar com galeria

- **Decisão:** Três polos novos entram na lista com foto de fachada e galeria de fotos internas (`gallery`). As fotos ficam em WebP em `public/polos/<slug>/`. `imagePosition` acerta o recorte das fachadas em retrato.
- **Contexto:** As fotos internas dos polos novos chegaram em ZIP/RAR. As páginas de polo só mostravam uma foto.
- **Alternativas descartadas:** Coordenadas aproximadas para o mapa (o mapa usa o endereço completo quando não há coordenadas). Inventar CEP ou número que não estava confirmado.
- **Impacto:** Polos com `isNew` não mostram o bloco de avaliações do Google. Endereços e CEPs confirmados pela equipe em 2026-12-02.

### 2026-11-12 - Pré-renderização no Express, prova em graduação

- **Decisão:** O Express injeta title, description, canonical e o conteúdo da URL no HTML de `/graduacao` e `/graduacao-cruzeiro/:slug`, lendo o mesmo Postgres da API. O React continua em `createRoot` e substitui o `#root` depois do JavaScript. URL desconhecida, ou curso inexistente, responde HTTP 404. As outras rotas seguem o shell atual.
- **Contexto:** O HTML inicial só tinha `#root` vazio; mecanismos de busca e agentes que não executam JavaScript não viam a grade nem o curso.
- **Alternativas descartadas:** SSR do React (`renderToString`) agora — os componentes buscam dados em `useEffect` e usam `window`, então o primeiro render sairia vazio e o risco de quebrar a interface é maior. Pré-render só no build — o catálogo muda no banco sem novo deploy.
- **Impacto:** Prova de conceito, sem mudança de layout, formulário, analytics ou rotas. Há um flash do HTML simples antes do React. Se o Postgres falhar, a página volta ao shell antigo com HTTP 200.

### 2026-11-12 - O pré-render não pode pintar no celular

- **Decisão:** O conteúdo pré-renderizado vai para `<noscript>`, com o `#root` vazio. O celular com JavaScript não monta esses nós, então não há troca de layout nem atraso da imagem principal. A listagem e o curso ficam em cache por 5 minutos. A página de pós não consulta o banco só para responder o HTML. No celular, o banner usa uma versão de 828 px e as fotos dos cursos em destaque carregam depois.
- **Contexto:** A lista de 128 cursos estava dentro do `#root`. O navegador desenhava esse bloco e o React apagava tudo em seguida. No celular isso aumentava o LCP, o deslocamento de layout e o trabalho da thread principal.
- **Alternativas descartadas:** Tirar o texto do HTML (os agentes sem JavaScript voltariam a ver a página vazia). Esconder o bloco com CSS (o Google trata texto oculto como disfarce).
- **Impacto:** Quem não executa JavaScript continua lendo o conteúdo. A interface com JavaScript não muda.

### 2026-09-16 - Graduação a partir do CMS Wix

- **Decisão:** Conteúdo de graduação (duração, formação, textos, meta, imagem) vem do export `graduacao.csv` do Wix. Preços continuam no CSV `preço+gradua.csv`. Slugs/URLs do banco não são alterados. Sync: `python scripts/import_cursos.py --sync-wix-grad`.
- **Contexto:** O import antigo inventava “5 semestres” para tecnólogo. O CMS tem 4/6/8/10/2 semestres.
- **Alternativas descartadas:** Reimport com TRUNCATE (quebraria IDs/slugs). Inferir duração pela formação.
- **Impacto:** 128 cursos de graduação atualizados no Postgres. Recarregar o site basta para a API refletir.

### 2026-09-16 - SEO, 404, sitemap, GA4 e busca

- **Decisão:** Metas por rota no front (`src/lib/seo.ts`), 404 real no catch-all do React Router, `sitemap.xml`/`robots.txt` no Express, GA4 via `VITE_GA_MEASUREMENT_ID` (sem ID no código), busca do Header em `/busca` separada dos filtros locais (acentos ignorados), recomendações determinísticas em `src/lib/recommendations.ts`.
- **Contexto:** Checklist de pendências sem mudar layout, API de cursos ou banco.
- **Alternativas descartadas:** Biblioteca de SEO/analytics; sitemap estático no build; redirecionar 404 para a Home.
- **Impacto:** Produção precisa de `VITE_GA_MEASUREMENT_ID` no build. Sitemap/canonical usam `SITE_URL` (hoje `https://banco-site-eduit.6tqx2r.easypanel.host`). Trocar para `https://eduit.com.br` quando o domínio definitivo estiver no ar.

### 2026-09-22 - PageSpeed (LCP, JS, gzip, imagens)

- **Decisão:** Gzip + cache no Express, code-split das rotas, listagem de cursos sem textos longos, WebP nas fotos de polo/banners, hero em `/hero.webp` com preload, GA adiado.
- **Contexto:** Relatórios PageSpeed desktop/mobile da home. Sem lib nova no app e sem mudança de layout.
- **Alternativas descartadas:** Pacote `compression`; reescrever o front; carregar todas as páginas no bundle inicial.
- **Impacto:** Home baixa menos JS/JSON. Polos deixam de puxar PNGs de ~2 MB. Reconverter imagens: `npx sharp` + `node scripts/compress-images.mjs` (sharp só no script, não no app).

### 2026-09-16 - Cursos no Postgres site_anhanguera

- **Decisão:** Catálogo de graduação e pós vive no Postgres `site_anhanguera`. O front Vite não conecta no banco; a API Express em `/api/cursos` lê as tabelas `cursos` e `curso_ofertas`.
- **Contexto:** Excel `BD - Eduit Graduação completa.xlsx` + CSV `preço+gradua.csv`. 128 graduações e 280 pós importados.
- **Alternativas descartadas:** Ler Postgres no browser (vaza senha). Importar só no Supabase (o pedido era o banco EasyPanel). Gerar JSON estático no build (não atualiza sem redeploy).
- **Impacto:** `npm run dev` sobe a API junto com o Vite. Produção usa `node server/index.js` servindo `dist` + API. Variáveis `DATABASE_*` ficam só no servidor.
