# ótimo — mercado saudável

Loja online do teste técnico Remopt (estágio em desenvolvimento web): lista de produtos com estoque, carrinho, finalização de compra "tudo ou nada" e histórico de pedidos.

> **Status:** frontend, backend e banco sobem juntos com `docker compose up --build` e a compra vai da tela até o PostgreSQL. Todos os itens obrigatórios e os cinco extras estão feitos. Ainda falta proteger no servidor as rotas de cadastro e edição de produtos (veja [O que ficou faltando](#o-que-ficou-faltando-e-o-que-eu-faria-com-mais-tempo)).

**Sumário:** [Como rodar](#como-rodar) · [Testes](#testes) · [Telas](#telas) · [Rotas da API](#rotas-da-api) · [Como uma compra funciona](#como-uma-compra-funciona) · [Decisões](#decisões) · [O que ficou faltando](#o-que-ficou-faltando-e-o-que-eu-faria-com-mais-tempo) · [Uso de IA](#uso-de-ia) · [Organização do código](#organização-do-código)

## Como rodar

Pré-requisito: apenas Docker (com Docker Compose).

```bash
docker compose up --build
```

| O quê | Endereço |
| --- | --- |
| Tela (frontend) | http://localhost:3000 |
| API (backend) | http://localhost:4000/api |
| Banco (PostgreSQL 17) | só dentro da rede do Docker (`db:5432`, usuário e senha `otimo`) |

Na subida, o backend espera o banco ficar pronto, cria as tabelas pelas migrações e cadastra os 16 produtos iniciais, com foto, se a tabela estiver vazia. Um deles, a Banana orgânica, começa sem estoque. Os dados ficam no volume `db-data`. Para começar do zero: `docker compose down -v`. Faça isso também se você subiu o projeto antes da troca do catálogo, porque os produtos iniciais só são cadastrados com o banco vazio.

### Ver o banco

O banco não fica exposto fora do Docker. Assim o projeto não briga com outro PostgreSQL que já esteja rodando na máquina. Com o projeto rodando, abra o `psql` dentro do container:

```bash
docker compose exec db psql -U otimo -d otimo
```

Consultas úteis:

```sql
\dt
SELECT id, name, price_in_cents, stock FROM products ORDER BY id;
SELECT id, total_in_cents, created_at FROM orders ORDER BY id DESC;
SELECT order_id, product_name, quantity, unit_price_in_cents, subtotal_in_cents FROM order_items ORDER BY order_id, id;
SELECT * FROM schema_migrations;
\q
```

Valores em dinheiro ficam em centavos (`1990` = R$ 19,90). Para uma consulta rápida sem entrar no `psql`:

```bash
docker compose exec db psql -U otimo -d otimo -c "SELECT id, name, stock FROM products ORDER BY id;"
```

Para ver uma compra chegando ao banco:
1. Rode o `SELECT` de `products`.
2. Finalize uma compra na tela.
3. Rode o `SELECT` de novo: o estoque diminuiu, e o pedido aparece em `orders` e `order_items`, com o preço do momento da compra.

### Rodar o backend sem Docker (desenvolvimento)

Precisa de um PostgreSQL rodando. Ajuste `DATABASE_URL` conforme `backend/.env.example`.

```bash
cd backend
npm install
npm run dev
```

### Rodar o frontend sem Docker (desenvolvimento)

```bash
cd frontend
npm install
npm run dev
```

## Testes

### Backend

Vitest + Supertest contra um **PostgreSQL de verdade**, porque o "tudo ou nada" e a concorrência dependem das transações e travas do banco (35 testes, em `backend/src/tests/`).

```bash
# com Docker (sobe o banco sozinho e usa o banco separado otimo_test)
docker compose --profile testes run --rm --build backend-tests

# sem Docker (precisa de um PostgreSQL; o nome do banco tem que terminar em _test)
cd backend
npm install
DATABASE_URL=postgres://otimo:otimo@localhost:5432/otimo_test npm test
```

Os testes apagam os dados entre um caso e outro. Por isso só rodam se o nome do banco terminar em `_test`, e o banco de testes é criado automaticamente se não existir.

| Arquivo | Cobre |
| --- | --- |
| `pedidos.test.ts` | Compra com sucesso diminui o estoque e grava o pedido; preço enviado pelo cliente é ignorado; `0,10 + 0,20 = 0,30`; histórico do mais recente ao mais antigo; falta de estoque responde `409` e não muda nada no banco; produto esgotado; linhas repetidas somadas; **8 compras simultâneas com estoque 3: só 3 passam e o estoque termina em 0**; `400` para carrinho vazio, quantidade zero, negativa, fracionada ou em texto, JSON malformado; `404` para produto inexistente |
| `produtos.test.ts` | Lista inicial com produto esgotado e fotos; cadastro com e sem imagem; `400` para preço, estoque e endereço de imagem inválidos; edição; `404`; `400` para código inválido; rota desconhecida |
| `dinheiroEmCentavos.test.ts` | Conversão entre texto decimal e centavos |

Para conferir que o teste de concorrência pega o problema de verdade, tirei a trava `FOR UPDATE` do serviço de pedidos: o teste falhou. Com a trava, ele passa.

### Frontend

Vitest + Testing Library, em `frontend/src/tests/` (53 testes).

```bash
# com Docker
docker compose --profile testes run --rm --build frontend-tests

# sem Docker
cd frontend
npm install
npm test
```

O que é testado:

| Arquivo | Cobre |
| --- | --- |
| `dinheiroEmCentavos.test.ts` | Conversão para centavos, `0,10 + 0,20 = 0,30`, subtotal exato |
| `carrinhoSlice.test.ts` | Adicionar, limite de estoque, remover, esvaziar, ajustar ao estoque novo |
| `seletores.test.ts` | Busca por nome sem acento, paginação, filtro por categoria, total do carrinho |
| `apiSimulada.test.ts` | Compra com sucesso baixa o estoque; `409` tudo ou nada sem alterar estoque; `400` dados inválidos; `404`; cadastro e edição de produto |
| `validacaoDeFormularios.test.ts` | Regras do formulário de produto (obrigatórios, preço, estoque, endereço da imagem) |
| `alteracoesDoPerfil.test.ts` | Perfil salva só os campos editados, valida só o que mudou e descreve o que foi atualizado |
| `buscaDeEnderecoPorCep.test.ts` | Busca no ViaCEP: endereço encontrado, CEP inexistente, CEP incompleto não chama a API, serviço fora do ar |
| `EditorDePerfil.test.tsx` | Digitar o CEP preenche rua, bairro, cidade e UF; CEP inexistente avisa e mantém o que foi digitado |
| `CartaoDeProduto.test.tsx` | Mostra nome, preço e estoque; mostra a foto; **Esgotado** bloqueado; não passa do estoque |
| `PaginaDeAdministracaoDeProdutos.test.tsx` | Bloqueia quem não é admin, filtra a tabela, mostra erros do formulário, edita e atualiza |

Nos dois projetos, `npm test` usa `scripts/executarTestes.mjs`, que inicia o Vitest pelo caminho real da pasta. No Windows, abrir o terminal em `c:\` (minúsculo) fazia o Vitest carregar duas cópias de si mesmo e nenhum teste rodar.

## Telas

| Rota | O que tem |
| --- | --- |
| `/` | Destaque, carrossel "Você sabia?", busca por nome, filtro por categoria, grade de produtos, detalhes do produto e carrinho lateral |
| `/pedidos` | Histórico de compras com data, total e itens |
| `/entrar` | Entrar, criar conta e "esqueci minha senha" (só no frontend, por enquanto) |
| `/perfil` | Editar dados, endereço de entrega e senha (só no frontend, por enquanto). Salva só os campos alterados, e o CEP completa rua, bairro, cidade e UF pelo ViaCEP |
| `/admin/produtos` | Administração: tabela de produtos, filtro por nome, cadastrar e editar (só para administrador) |

O que a tela já cobre do enunciado:

- Produto sem estoque aparece como **Esgotado** e não pode ser adicionado.
- No carrinho dá para alterar a quantidade e remover itens; mostra subtotal por item e total. A quantidade nunca passa do estoque.
- **Finalizar compra** envia só `productId` e `quantity`. Preço e total exibidos depois vêm da resposta da API.
- Se faltar estoque, a tela mostra quais produtos falharam ("você pediu 3, restam 2"), não altera nada e oferece **Ajustar quantidades**.
- Depois de uma compra com sucesso: esvazia o carrinho, mostra a confirmação e recarrega o estoque.
- Extras:
  - **Busca por nome** no cabeçalho, sem diferenciar acentos e maiúsculas (`rucula`, `AMENDOAS`, `castanha`).
  - **Paginação** da lista de produtos (8 por página). Mudar a busca ou a categoria volta para a página 1.
  - **Cadastro e edição de produtos** em `/admin/produtos`, com validação e prévia do cartão.
  - Carrinho mantido após recarregar a página (localStorage).
  - Testes no frontend (veja abaixo).

### Entrar como administrador

Em `/entrar`, use o e-mail **`admin@otimo.com`** e qualquer senha com 8 ou mais caracteres. Aparecem o link **Administração** no cabeçalho e **Administrar produtos** no menu da conta. Outros e-mails entram como cliente e veem "Área restrita" em `/admin/produtos`.

O papel de administrador é decidido no navegador, só para a tela funcionar: esconder a tela é conveniência, não segurança. A API ainda aceita `POST` e `PUT /api/products` sem login; proteger essas rotas é o primeiro item de [O que ficou faltando](#o-que-ficou-faltando-e-o-que-eu-faria-com-mais-tempo).

### Ver o erro de falta de estoque

Como se outra pessoa tivesse comprado ao mesmo tempo:

1. Coloque 2 unidades de **Morangos** no carrinho.
2. Em outra aba, entre como administrador e mude o estoque dele para 1 em `/admin/produtos`. Ou, pelo terminal:
   ```bash
   curl -X PUT http://localhost:4000/api/products/5 -H "Content-Type: application/json" -d '{"name":"Morangos","unit":"250 g","category":"Frutas","price":"9.90","stock":1,"imageUrl":"/produtos/morangos.webp"}'
   ```
3. Volte à primeira aba e clique em **Finalizar compra**.

A API responde `409`, a tela mostra "Morangos: você pediu 2, resta 1" e nenhum estoque muda.

Rodando o frontend com a API simulada (`npm run dev`), dá para fazer o mesmo abrindo `http://localhost:3000/?simularFaltaDeEstoque`.

## Rotas da API

Base: `http://localhost:4000/api`. Corpo e respostas em JSON.

| Método | Caminho | Recebe | Devolve |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | `200` `{ "status": "ok" }` (usado pelo healthcheck do Docker) |
| `GET` | `/api/products` | — | `200` lista de produtos, por código |
| `POST` | `/api/products` | `{ "name", "description", "unit", "category", "price": "34.90", "stock": 6, "imageUrl": "/produtos/x.webp" }` (`description` e `imageUrl` são opcionais) | `201` produto criado · `400` dados inválidos |
| `PUT` | `/api/products/:id` | mesmo corpo do `POST` | `200` produto atualizado · `400` dados ou código inválidos · `404` produto não existe |
| `GET` | `/api/orders` | — | `200` lista de pedidos, do mais recente ao mais antigo, com itens |
| `POST` | `/api/orders` | `{ "items": [{ "productId": 1, "quantity": 2 }] }` | `201` pedido criado · `400` dados inválidos · `404` produto não existe · `409` estoque insuficiente |

Formatos:

```jsonc
// Produto
{ "id": 1, "name": "Abacate", "description": "…", "unit": "unidade", "category": "Frutas", "price": "6.50", "stock": 18, "imageUrl": "/produtos/abacate.webp" }

// Pedido
{
  "id": 1,
  "createdAt": "2026-12-08T18:33:00.000Z",
  "total": "13.00",
  "items": [{ "productId": 1, "productName": "Abacate", "quantity": 2, "unitPrice": "6.50", "subtotal": "13.00" }]
}

// Erro (todas as rotas)
{ "error": { "code": "INSUFFICIENT_STOCK", "message": "Estoque insuficiente para: Morangos.",
             "details": [{ "productId": 5, "productName": "Morangos", "requested": 2, "available": 1 }] } }
```

Códigos de erro:
- `VALIDATION_ERROR` (`400`, com `details` listando cada problema);
- `PRODUCT_NOT_FOUND` (`404`);
- `INSUFFICIENT_STOCK` (`409`, com `details` por produto);
- `ROUTE_NOT_FOUND` (`404`);
- `INTERNAL_ERROR` (`500`).

## Como uma compra funciona

1. A tela envia só `productId` e `quantity`. Preço e total nunca saem do navegador.
2. `validacaoDePedidos.ts` recusa com `400`: carrinho vazio, `items` que não é lista, código ou quantidade que não sejam inteiros positivos. Linhas repetidas do mesmo produto são somadas.
3. `servicoDePedidos.ts` abre uma **transação** e lê os produtos com `SELECT … FOR UPDATE`, sempre em ordem de código.
   - A trava faz uma segunda compra do mesmo produto esperar a primeira terminar e então ler o estoque já atualizado.
   - A ordem fixa evita deadlock entre compras com vários produtos.
4. Dentro da transação:
   1. se algum produto não existe, responde `404`;
   2. se algum não tem estoque suficiente, responde `409` com a lista do que faltou;
   3. se está tudo certo, calcula os valores com o preço do banco, diminui o estoque e grava o pedido e os itens.
5. Qualquer erro desfaz a transação inteira, então nada é gravado pela metade.
6. Como última proteção, o banco tem `CHECK (stock >= 0)`: mesmo um bug no código não deixa o estoque ficar negativo.

## Decisões

- **Dinheiro em centavos inteiros.**
  - No banco: preço em `INTEGER`; subtotal e total em `BIGINT`, que não estoura com quantidades grandes.
  - Nas contas: inteiros em JS.
  - Na API: o valor viaja como texto decimal (`"19.90"`).
  - Assim `0,10 + 0,20` dá `0,30`. O frontend faz o mesmo em `utils/dinheiroEmCentavos.ts`.
- **Preço do item gravado no pedido.** `order_items` guarda nome, preço unitário e subtotal do momento da compra, então editar um produto depois não muda o histórico.
- **Migrações com Umzug** (`backend/src/database/migrations/`) em vez de `sequelize.sync()`. As tabelas e as restrições do banco ficam versionadas, e cada migração roda uma vez só (registro na tabela `schema_migrations`).
- **Produtos iniciais só com o banco vazio.** Assim reiniciar o container não duplica produtos nem desfaz o estoque.
- **Trava de linha (`SELECT … FOR UPDATE`) para a concorrência.** A alternativa era um `UPDATE … SET stock = stock - n WHERE stock >= n` por produto. Escolhi a trava porque, com ela, dá para conferir todos os itens primeiro e devolver de uma vez a lista completa do que faltou, que é o que a tela mostra. O `CHECK (stock >= 0)` no banco fica como segunda barreira.
- **Códigos HTTP.** `400` para corpo inválido (carrinho vazio, quantidade zero, negativa, fracionada ou em texto), `404` para produto que não existe e `409 Conflict` para falta de estoque. O pedido é válido, mas conflita com o estado atual do estoque, e pode dar certo se a pessoa ajustar as quantidades.
- **Linhas repetidas do mesmo produto são somadas** antes de conferir o estoque, para que `[{1, 2}, {1, 2}]` seja tratado como 4 unidades e não passe duas vezes pela conferência.
- **O histórico mostra todas as compras da loja.** O enunciado não pede login, então os pedidos não têm dono. Com usuários de verdade, `orders` ganharia um `user_id` e o histórico seria filtrado por ele.
- **Banco sem porta exposta.** Evita conflito com um PostgreSQL que já esteja rodando na máquina de quem testa. O acesso é pelo `docker compose exec db psql` (veja [Ver o banco](#ver-o-banco)).
- **Express 5**, porque erros lançados em rotas `async` chegam sozinhos ao tratamento de erros, sem `try/catch` ou wrapper em cada rota.
- **Testes do backend com banco real** em vez de mocks, porque a regra mais importante depende de transação e trava.
- **Busca e paginação no frontend**, porque o catálogo é pequeno. Com um catálogo grande, o caminho seria `GET /api/products?search=&page=&pageSize=`.
- **API simulada no frontend** (`frontend/src/api/apiSimulada.ts`), com as mesmas regras do backend. Ela permitiu construir as telas antes da API e é usada nos testes do frontend. No Docker o frontend usa a API real (`NEXT_PUBLIC_USE_MOCK_API=false`).
- **Carrinho no `localStorage`**, como o enunciado permite. Ao recarregar a lista de produtos, o carrinho é ajustado ao estoque novo, para não tentar comprar mais do que existe.
- **Redux Toolkit** para o estado compartilhado entre telas (produtos, carrinho, compra, pedidos e conta), com seletores testados separadamente da interface.
- **Nomes em português nos arquivos e em inglês no código.** Pastas em inglês, arquivos e componentes em português (`CartaoDeProduto.tsx` exporta `CartaoDeProduto`), e variáveis, tipos e funções em inglês. O código não tem comentários: a ideia é que os nomes expliquem o que cada parte faz.

| Variável do frontend (build) | Padrão | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` | `false` para usar o backend real (é o que o `docker-compose.yml` faz) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Endereço da API, visto pelo navegador |

| Variável do backend | Padrão | Uso |
| --- | --- | --- |
| `PORT` | `4000` | Porta da API |
| `DATABASE_URL` | `postgres://otimo:otimo@localhost:5432/otimo` | Conexão com o PostgreSQL |
| `CORS_ORIGIN` | `http://localhost:3000` | Origens liberadas para o navegador (separadas por vírgula) |

## Imagens dos produtos

As fotos dos 16 produtos vêm da API pública do [TheMealDB](https://www.themealdb.com/api.php), no endereço `https://www.themealdb.com/images/ingredients/<Nome>.png`.
- Escolhi só alimentos in natura, castanhas e mel. Na API, as embalagens (arroz, aveia, iogurte, sucos) mostram marcas reais, e uma loja nossa não deveria exibir marca de outras empresas.
- As imagens foram baixadas uma vez, reduzidas para 480 px e convertidas para WebP (16 a 81 KB cada). Ficam em `frontend/public/produtos/`, então a loja não depende da internet para mostrá-las.
- O TheMealDB libera o uso das imagens para projetos de estudo e teste, que é o caso deste projeto.

O endereço da foto fica no banco (`products.image_url`, criado na migração `003`) e chega à tela pelo campo `imageUrl`. No admin dá para trocar ou apagar esse endereço. Sem foto, ou se a imagem não carregar, o cartão mostra as iniciais do produto.

## Busca de endereço pelo CEP

No perfil, quando o CEP chega a 8 números, o navegador consulta o [ViaCEP](https://viacep.com.br) (público, sem chave) e preenche rua, bairro, cidade e UF; depois o cursor vai para o campo **Número**. Só os campos que o ViaCEP devolve preenchidos são trocados: num CEP de cidade pequena, sem rua cadastrada, a rua digitada continua lá. Se o CEP não existir, ou o ViaCEP não responder em 6 segundos, aparece um aviso abaixo do campo e o endereço pode ser digitado à mão. A busca fica em `frontend/src/api/buscaDeEnderecoPorCep.ts` e o hook em `components/profile/useBuscaDeEnderecoPeloCep.ts`.

## O que ficou faltando e o que eu faria com mais tempo

**Ficou faltando**
- **Permissão de administrador no servidor.** A tela `/admin/produtos` só aparece para quem entra com `admin@otimo.com`, mas `POST`/`PUT /api/products` ainda aceitam qualquer chamada. O próximo passo é um login de verdade que devolva um token e exigir esse token nessas rotas (`401` sem login, `403` para quem não é admin).
- **Login, cadastro e perfil** são só telas, sem chamada a nenhuma API. Os dados ficam no navegador.

**Faria com mais tempo**
- Tabela de usuários com senha guardada em hash (bcrypt), login que devolve um token, e pedidos ligados a quem comprou.
- Busca e paginação no servidor (`GET /api/products?search=&page=&pageSize=`), para catálogos grandes.
- Uma chave de idempotência no `POST /api/orders`, para que um clique duplo ou uma nova tentativa depois de queda de rede não gere dois pedidos.
- Testes de ponta a ponta (Playwright) rodando a compra na tela contra a API real, além dos testes de unidade e de API que já existem.
- Integração contínua (GitHub Actions) rodando os testes do backend e do frontend a cada push.
- Logs estruturados e o `id` do pedido nos logs, para rastrear uma compra da tela até o banco.

## Uso de IA

Usei um assistente de IA para programação como apoio, para ganhar agilidade: ele acelerou a escrita do código, dos testes e da documentação, enquanto as regras do projeto, as decisões e a conferência do resultado ficaram comigo.

**Em que partes ajudou**
- **Design:** o protótipo visual da loja foi feito com IA, e as telas em Next.js + MUI foram implementadas a partir dele.
- **Frontend:** componentes, slices do Redux Toolkit, API simulada, animações, ajustes de responsividade, tela de administração, busca, paginação, edição de perfil e busca de CEP.
- **Backend:** estrutura do Express, modelos do Sequelize, migrações, serviço de pedidos com transação e trava, validações e tratamento de erros.
- **Testes, Docker e README:** testes do backend e do frontend, `Dockerfile`s, `docker-compose.yml` e os rascunhos deste README.
- **Imagens:** script que baixou as fotos do TheMealDB e as converteu para WebP.

**Como conferi o que ela gerou**
- **Regras e revisão:** defini as regras antes de pedir o código (sem comentários, nomes descritivos, pastas em inglês e arquivos em português, dinheiro em centavos, tudo ou nada com transação) e revisei cada parte, pedindo explicação do que não entendia, principalmente do caminho da compra (`rotasDePedidos.ts` → `validacaoDePedidos.ts` → `servicoDePedidos.ts`).
- **Teste do teste de concorrência:** tirei a trava `FOR UPDATE` do serviço de pedidos e confirmei que o teste falha; com a trava de volta, ele passa. Assim sei que o teste pega o problema de verdade.
- **Do zero, como quem vai avaliar:** apaguei os volumes, rodei `docker compose up --build` e fiz o caminho inteiro pela tela. Coloquei produtos no carrinho, tentei passar do estoque, finalizei a compra e provoquei a falta de estoque mudando o estoque pelo admin no meio da compra.
- **Direto no banco:** com o `psql`, depois de esgotar os Mirtilos pela tela, conferi que o estoque ficou em 0 e que o pedido e os itens foram gravados com o preço do momento.
- **Cada erro da API:** chamei a API com `curl` para cada caso de erro (quantidade zero e negativa, carrinho vazio, produto inexistente, preço falso enviado pelo cliente) e para 10 compras simultâneas do último item em estoque: 1 passou, 9 receberam `409` e o estoque terminou em 0.
- **Testes e telas:** rodei os testes (35 no backend, 53 no frontend) pelo Docker e olhei capturas das telas em computador e celular.
- **O que corrigi ou descartei:**
  - a página do celular ficava mais larga que a tela;
  - a tabela do admin não cabia no celular;
  - o Vitest não rodava no Windows com `c:` minúsculo;
  - a primeira fonte de imagens tinha links quebrados, e o catálogo foi trocado para não mostrar marcas reais de outras empresas.

## Stack

**Backend**
- Node.js 22 + TypeScript + Express 5 (erros de rotas assíncronas chegam direto ao tratamento de erros)
- PostgreSQL 17 + Sequelize 6, com migrações pelo Umzug
- Vitest + Supertest para os testes

**Frontend**

- Next.js 16 (App Router) + React 19 + TypeScript
- MUI 9 (tema próprio em `theme/temaOtimo.ts`, com as cores e a tipografia do design)
- Redux Toolkit (produtos, carrinho, finalização da compra, pedidos, interface e conta)
- Fontes Outfit e Inter via `@fontsource` (funciona sem acesso à internet no build)
- Vitest + Testing Library (jsdom) para os testes

## Organização do código

Pastas em inglês, arquivos em português. Cada componente tem o mesmo nome do arquivo.

```
backend/src/
├── servidor.ts           sobe a API: espera o banco, roda migrações, cadastra produtos iniciais
├── aplicativo.ts         monta o Express (CORS, JSON, rotas, erros)
├── config/               variáveis de ambiente
├── database/             conexão, migrações e produtos iniciais
├── errors/               ApiError e formato dos erros
├── http/                 rotas, formato das respostas e tratamento de erros
├── models/               Product, Order, OrderItem (Sequelize)
├── services/             regras de produtos e da compra (transação)
├── tests/                testes com Supertest e banco real
├── utils/                dinheiro em centavos
└── validation/           validação dos corpos das requisições

frontend/src/
├── app/                  rotas do Next.js ((loja)/, entrar/)
├── api/                  contrato, cliente HTTP, API simulada e dados iniciais
├── components/
│   ├── account/          GavetaDoMenuDaConta
│   ├── admin/            PaginaDeAdministracaoDeProdutos, DialogoDeFormularioDeProduto
│   ├── auth/             PaginaDeAcesso, FormularioDeAcesso, MedidorDeForcaDaSenha…
│   ├── cart/             GavetaDoCarrinho, ItemDoCarrinho, AlertaDeFaltaDeEstoque…
│   ├── catalog/          SecaoDeProdutos, CartaoDeProduto, PaginacaoDeProdutos…
│   ├── home/             SecaoDeDestaque, CarrosselDeCuriosidades
│   ├── icons/            IconesDeTraco
│   ├── layout/           CabecalhoDoSite, RodapeDoSite, EstruturaDaLoja
│   ├── motion/           RevelarAoRolar
│   ├── orders/           ListaDeHistoricoDePedidos, CartaoDePedido
│   ├── profile/          EditorDePerfil, BarraDeAlteracoesNaoSalvas, useBuscaDeEnderecoPeloCep
│   └── providers/        ProvedoresDoApp
├── store/                slices do Redux Toolkit, seletores e hooks
├── tests/                testes (Vitest + Testing Library) e support/ com a configuração
├── theme/                tokens de design, tema MUI e animações
├── types/                modelos compartilhados
└── utils/                dinheiro em centavos, formatação, validação
```

## Animações

Movimento sem atrapalhar o uso: cards que sobem no hover, blocos flutuantes com parallax seguindo o mouse no destaque, zoom lento nas imagens, conteúdo que aparece ao rolar a página, contadores que "pulsam" ao mudar, gaveta do carrinho deslizando, check desenhado na confirmação e "tremida" no formulário inválido. Tudo respeita `prefers-reduced-motion`.
