# FlyingManager

**Gestão de campeonatos e batalhas de dança em tempo real.** Do cadastro dos dançarinos ao telão do evento:
o DJ inicia o round, os jurados votam pelo celular e o resultado aparece no telão na hora.

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Funcionalidades

- **Campeonatos e ligas**: criação de campeonatos, inscrições com aprovação, ligas com ranking por pontuação acumulada.
- **Batalhas ao vivo**: o DJ configura rounds, cronômetro e música; o sistema conduz as entradas em sequência.
- **Votação dos jurados** em tempo real, com notas por critério (*corpo*, *mente* e *alma*) e confirmação de cada jurado antes de avançar.
- **Telão**: tela pública para projetor, com troca de visualização, pausa e fundo em vídeo controlados pela produção.
- **Perfis por função**, cada um com sua tela:

| Perfil | O que faz |
|---|---|
| Superadmin | Administra usuários, patrocinadores e todo o sistema |
| Creator | Organiza campeonatos e ligas |
| Dançarino | Se inscreve, acompanha batalhas e resultados |
| Jurado | Vota nas batalhas pelo celular |
| DJ | Inicia rounds, controla cronômetro e música |
| MC | Acompanha a ordem das entradas e o placar |
| Produção | Controla o telão e o andamento do evento |

- **Patrocinadores** com slider no cabeçalho, **financeiro** do campeonato, upload de fotos e **log de atividades**.

## Arquitetura

```
frontend (React + Vite, servido pelo Nginx)
   │  REST /api  +  WebSocket (Socket.io)
   ▼
backend (Express + Socket.io)  ──►  SQLite (Sequelize)
   │
   └── uploads/ (avatares, campeonatos, ligas)
```

- **Backend**: `backend/src` organizado em `models` (15 modelos Sequelize), `controllers`, `routes` (API REST),
  `middlewares` (autenticação JWT, upload com Multer, log de atividades) e `sockets` (eventos da batalha ao vivo).
- **Frontend**: `frontend/src/views` com uma tela por perfil (`Judge`, `Dj`, `Mc`, `Production`, `Telao`, `AdminPanel`…).

## Como rodar

### Com Docker

```bash
cp .env.example .env    # preencha JWT_SECRET e, se quiser, o superadmin
docker compose up -d --build
```

Nenhum segredo fica no código: tudo vem de variáveis de ambiente (veja [`.env.example`](.env.example)).

| Variável | Para quê |
|---|---|
| `JWT_SECRET` | Chave de assinatura dos tokens de login. **Obrigatória em produção**: sem ela o backend não inicia |
| `SUPERADMIN_EMAIL` / `SUPERADMIN_SENHA` | Superadmin garantido na inicialização (a senha só é usada se o usuário ainda não existir) |
| `SUPERADMIN_NOME` / `SUPERADMIN_TELEFONE` | Dados opcionais do superadmin |
| `ADMIN_CONTATO_EMAIL` / `ADMIN_CONTATO_WHATSAPP` | Contato mostrado a quem pede permissão para criar campeonatos |
| `PORT` | Porta do backend (padrão `5000`) |
| `DB_PATH` | Caminho do banco SQLite |

### Em desenvolvimento

```bash
cd backend  && cp .env.example .env && npm install && npm run dev     # API em http://localhost:5000
cd frontend && npm install && npm run dev     # interface do Vite
```

## Autor

**Marcelo Olimpio** · [Portfólio](https://marceloolimpio.com.br) · [GitHub](https://github.com/M-DEV77)
