# Vidly

Locadora de filmes do curso [Mastering React](https://codewithmosh.com/p/mastering-react),
do Mosh Hamedani, atualizada para as versões atuais.

| Pasta | O que é | Stack |
|---|---|---|
| `api-node/` | API REST, porta 3900 | Node 26, Express 5, Mongoose 9, Joi, Vitest |
| `web/` | Frontend, porta 5173 | React 19, React Router 8, Vite 8, Bootstrap 5, Vitest |

## Como rodar

Precisa do Node 26 (LTS) e de um MongoDB em `localhost:27017` rodando como replica
set, porque os aluguéis usam transação. O `mongodb/` do repositório `docker` já sobe
assim.

```bash
cd api-node
npm install
npm run seed
npm run dev
```

Em outro terminal:

```bash
cd web
npm install
npm run dev
```

O app abre em <http://localhost:5173>. O seed cria o admin `admin@vidly.com` /
`vidly123`, só para uso local.

> `npm run seed` **apaga** filmes, gêneros, clientes e aluguéis antes de recriar os
> dados de exemplo. Os usuários ficam.

## Comandos

Valem nas duas pastas: `npm run dev`, `npm test`, `npm run lint`. No `web/` há também
`npm run build`. Os testes da API usam o banco `vidly_tests`, no mesmo MongoDB.

## Configuração

| Onde | Variável | Padrão |
|---|---|---|
| API | `vidly_db` | `mongodb://localhost:27017/vidly` |
| API | `vidly_jwtPrivateKey` | chave insegura, recusada com `NODE_ENV=production` |
| API | `PORT` | `3900` |
| Web | `VITE_API_URL` (`web/.env`) | `http://localhost:3900/api` |

## Quem pode o quê

| Ação | Visitante | Usuário | Admin |
|---|---|---|---|
| Ver filmes | sim | sim | sim |
| Criar e editar filmes | | sim | sim |
| Clientes e aluguéis | | sim | sim |
| Excluir filmes | | | sim |

O "like" dos filmes vive só na tela: a API não tem onde gravá-lo.

## Créditos

- API baseada em [mosh-hamedani/vidly-api-node](https://github.com/mosh-hamedani/vidly-api-node).
- Ideias para as telas de clientes e aluguéis e para o contexto de usuário:
  [jennatuckerdeveloper/React-Video-Rentals-App](https://github.com/jennatuckerdeveloper/React-Video-Rentals-App)
  e [ddddami/vidly](https://github.com/ddddami/vidly).
