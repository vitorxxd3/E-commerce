# ótimo — mercado saudável

Loja online do teste técnico Remopt (estágio em desenvolvimento web): lista de produtos com estoque, carrinho, finalização de compra "tudo ou nada" e histórico de pedidos.

> **Status:** o **frontend** está pronto e funcionando sozinho, com uma API simulada no navegador, e tem testes automatizados. O backend (Express + Sequelize + PostgreSQL) e os testes dele vêm na próxima etapa. Este README será completado quando eles entrarem.

## Como rodar

Pré-requisito: apenas Docker (com Docker Compose).

```bash
docker compose up --build
```

| O quê | Endereço |
| --- | --- |
| Tela (frontend) | http://localhost:3000 |
| API (backend) | http://localhost:4000/api *(próxima etapa)* |

### Rodar o frontend sem Docker (desenvolvimento)

```bash
cd frontend
npm install
npm run dev
```

## Testes do frontend

Vitest + Testing Library, em `frontend/src/tests/` (37 testes).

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
| `validacaoDeFormularios.test.ts` | Regras do formulário de produto (obrigatórios, preço, estoque) |
| `CartaoDeProduto.test.tsx` | Mostra nome, preço e estoque; **Esgotado** bloqueado; não passa do estoque |
| `PaginaDeAdministracaoDeProdutos.test.tsx` | Bloqueia quem não é admin, filtra a tabela, mostra erros do formulário, edita e atualiza |

`npm test` usa `scripts/executarTestes.mjs`, que inicia o Vitest pelo caminho real da pasta. No Windows, abrir o terminal em `c:\` (minúsculo) fazia o Vitest carregar duas cópias de si mesmo e nenhum teste rodar.

## Telas

| Rota | O que tem |
| --- | --- |
| `/` | Destaque, carrossel "Você sabia?", busca por nome, filtro por categoria, grade de produtos, detalhes do produto e carrinho lateral |
| `/pedidos` | Histórico de compras com data, total e itens |
| `/entrar` | Entrar, criar conta e "esqueci minha senha" (só no frontend, por enquanto) |
| `/perfil` | Editar dados, endereço de entrega e senha (só no frontend, por enquanto) |
| `/admin/produtos` | Administração: tabela de produtos, filtro por nome, cadastrar e editar (só para administrador) |

O que a tela já cobre do enunciado:

- Produto sem estoque aparece como **Esgotado** e não pode ser adicionado.
- No carrinho dá para alterar a quantidade e remover itens; mostra subtotal por item e total. A quantidade nunca passa do estoque.
- **Finalizar compra** envia só `productId` e `quantity`. Preço e total exibidos depois vêm da resposta da API.
- Se faltar estoque, a tela mostra quais produtos falharam ("você pediu 3, restam 2"), não altera nada e oferece **Ajustar quantidades**.
- Depois de uma compra com sucesso: esvazia o carrinho, mostra a confirmação e recarrega o estoque.
- Extras:
  - **Busca por nome** no cabeçalho, sem diferenciar acentos e maiúsculas (`granola`, `ACUCAR`, `cha`).
  - **Paginação** da lista de produtos (8 por página). Mudar a busca ou a categoria volta para a página 1.
  - **Cadastro e edição de produtos** em `/admin/produtos`, com validação e prévia do cartão.
  - Carrinho mantido após recarregar a página (localStorage).
  - Testes no frontend (veja abaixo).

### Entrar como administrador

Em `/entrar`, use o e-mail **`admin@otimo.com`** e qualquer senha com 8 ou mais caracteres. Aparecem o link **Administração** no cabeçalho e **Administrar produtos** no menu da conta. Outros e-mails entram como cliente e veem "Área restrita" em `/admin/produtos`.

Hoje o papel de administrador é decidido no navegador, só para a tela funcionar. Na etapa do backend, `POST` e `PUT /api/products` vão exigir login de administrador e responder `401`/`403` para os demais. Esconder a tela é conveniência, não segurança.

### Ver o erro de falta de estoque

Abra `http://localhost:3000/?simularFaltaDeEstoque`, adicione itens e finalize: a API simulada reduz o estoque do primeiro item antes de conferir, como se outra pessoa tivesse comprado ao mesmo tempo.

## API simulada x API real

O frontend fala com a API por um contrato único (`frontend/src/api/contratoDaApi.ts`). Duas implementações:

- `apiSimulada.ts`: guarda produtos e pedidos no `localStorage`, com as mesmas regras do backend (validação, 404, 409 tudo ou nada, valores em centavos).
- `apiHttp.ts`: chama o backend de verdade.

A escolha é feita por variável de ambiente no build:

| Variável | Padrão | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` | `false` para usar o backend real |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Endereço da API |

Contrato que o backend vai implementar:

| Método | Caminho | Recebe | Devolve |
| --- | --- | --- | --- |
| `GET` | `/api/products` | — | `200` `Product[]` |
| `GET` | `/api/orders` | — | `200` `Order[]` (mais recente primeiro) |
| `POST` | `/api/orders` | `{ "items": [{ "productId": 1, "quantity": 2 }] }` | `201` `Order` · `400` dados inválidos · `404` produto não existe · `409` estoque insuficiente |
| `POST` | `/api/products` | `{ "name", "description", "unit", "category", "price": "34.90", "stock": 6 }` | `201` `Product` · `400` dados inválidos · `401`/`403` sem permissão *(backend)* |
| `PUT` | `/api/products/:id` | mesmo corpo do `POST` | `200` `Product` · `400` · `404` · `401`/`403` *(backend)* |

A busca e a paginação rodam no frontend sobre a lista completa, que é pequena. Se o catálogo crescer, o backend pode aceitar `GET /api/products?search=&page=&pageSize=` sem mudar as telas.

Erros seguem `{ "error": { "code", "message", "details?" } }`. No `409`, `details` traz `[{ productId, productName, requested, available }]`.

Valores em dinheiro trafegam como **string decimal** (`"19.90"`) e o frontend converte para **centavos inteiros** antes de qualquer conta (`utils/dinheiroEmCentavos.ts`). Assim `0,10 + 0,20` dá `0,30`, sem erro de ponto flutuante.

## Stack do frontend

- Next.js 16 (App Router) + React 19 + TypeScript
- MUI 9 (tema próprio em `theme/temaOtimo.ts`, com as cores e a tipografia do design)
- Redux Toolkit (produtos, carrinho, finalização da compra, pedidos, interface e conta)
- Fontes Outfit e Inter via `@fontsource` (funciona sem acesso à internet no build)
- Vitest + Testing Library (jsdom) para os testes

## Organização do código

Pastas em inglês, arquivos em português. Cada componente tem o mesmo nome do arquivo.

```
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
│   ├── profile/          EditorDePerfil, BarraDeAlteracoesNaoSalvas
│   └── providers/        ProvedoresDoApp
├── store/                slices do Redux Toolkit, seletores e hooks
├── tests/                testes (Vitest + Testing Library) e support/ com a configuração
├── theme/                tokens de design, tema MUI e animações
├── types/                modelos compartilhados
└── utils/                dinheiro em centavos, formatação, validação
```

## Animações

Movimento sem atrapalhar o uso: cards que sobem no hover, blocos flutuantes com parallax seguindo o mouse no destaque, zoom lento nas imagens, conteúdo que aparece ao rolar a página, contadores que "pulsam" ao mudar, gaveta do carrinho deslizando, check desenhado na confirmação e "tremida" no formulário inválido. Tudo respeita `prefers-reduced-motion`.
