# 🏗️ FlyingManager — Estrutura de Código (codigo.md)

> **Última atualização:** 2026-08-06  
> **Versão:** ver 0.02  
> **Desenvolvido por:** BoxHoney — Marcelo Olímpio

---

## 📁 Estrutura Geral do Repositório

```
FLYINGMANAGER/
├── backend/          # Servidor Node.js + Express + SQLite
├── frontend/         # Aplicação React + Vite
├── base/             # Arquivos de configuração base
├── rg/               # Regras, documentação e controle de versão
├── docker-compose.yml
└── .gitignore
```

---

## 🗄️ 1. Banco de Dados

**Tecnologia:** SQLite (arquivo `backend/database.sqlite`)  
**ORM:** Sequelize  
**Configuração:** `backend/src/config/`

### Entidades (14 modelos em `backend/src/models/`)

| Arquivo | Entidade | Descrição |
|---|---|---|
| `Usuario.js` | **Usuario** | Conta unificada: dados de login + perfil artístico. Campos: `nome`, `email`, `senha_hash`, `role`, `foto_url`, `apelido`, `nome_artistico`, `crew_grupo`, `idade`, `altura`, `peso`, `nacionalidade`, `resumo_artistico`, `plano_max_chaveamento`, `plano_status` |
| `Campeonato.js` | **Campeonato** | Torneio completo. Campos: `nome`, `tipo_danca`, `formato_disputa`, `tamanho_chaveamento`, `local`, `data`, `arte_url`, `cor_lado_a`, `cor_lado_b`, preços, regras financeiras |
| `CampeonatoPermissao.js` | **CampeonatoPermissao** | Colaboradores autorizados. Campos: `campeonato_id`, `usuario_id`, `permissao` |
| `CampeonatoParticipante.js` | **CampeonatoParticipante** | Associação Campeonato ↔ Usuário. Campos: `status`, `isento_taxa`, `cache_contratado`, `is_bypass` |
| `CampeonatoPatrocinador.js` | **CampeonatoPatrocinador** | Associação entre campeonato e sponsor |
| `Batalha.js` | **Batalha** | Batalha individual ou em grupo. Campos: `fase` (eliminatoria/chaves), `status`, `round_atual`, `bracket_slot` |
| `BatalhaParticipante.js` | **BatalhaParticipante** | Dançarino em batalha. Armazena pontuações e lado (A ou B) |
| `Voto.js` | **Voto** | Nota de jurado por round. Campos: `jurado_id`, `dancarino_id`, `round_numero`, `nota_corpo`, `nota_mente`, `nota_alma` |
| `Liga.js` | **Liga** | Agrupamento de campeonatos com ranking geral |
| `LigaCampeonato.js` | **LigaCampeonato** | Relação Liga ↔ Campeonato |
| `LigaPontuacao.js` | **LigaPontuacao** | Pontos acumulados por dançarino na liga |
| `Sponsor.js` | **Sponsor** | Patrocinadores. Campo `is_master` = exibido em todos os eventos |
| `SolicitacaoParticipacao.js` | **SolicitacaoParticipacao** | Pedidos e convites de inscrição em campeonatos |
| `SolicitacaoCreator.js` | **SolicitacaoCreator** | Solicitação de upgrade de conta para role `creator` |

### Relacionamentos principais (definidos em `models/index.js`)
- `Campeonato` hasMany `CampeonatoParticipante`, `Batalha`, `CampeonatoPermissao`
- `Batalha` hasMany `BatalhaParticipante`, `Voto`
- `Usuario` hasMany `CampeonatoParticipante`, `BatalhaParticipante`, `Voto`
- `Sponsor` belongsToMany `Campeonato` through `CampeonatoPatrocinador`

---

## ⚙️ 2. Backend

**Tecnologia:** Node.js + Express  
**Entrada:** `backend/src/app.js`  
**Porta padrão:** 3001

### Estrutura de pastas

```
backend/src/
├── app.js                  # Configuração Express, middlewares, rotas, Socket.io, detecção de IP local
├── config/                 # Configuração do banco Sequelize
├── models/                 # 14 modelos Sequelize (listados acima)
├── controllers/            # Lógica de negócios (6 controllers)
├── routes/
│   └── api.js              # Todas as rotas REST da API em um único arquivo
├── middlewares/            # Autenticação JWT (verifyToken, isAdmin, etc.)
└── sockets/                # Handlers de eventos Socket.io em tempo real
```

### Controllers (`backend/src/controllers/`)

| Arquivo | Responsabilidade |
|---|---|
| `AuthController.js` | Registro, login, JWT, perfil, upgrade creator, upload de foto |
| `ChampionshipController.js` | CRUD completo de campeonatos, participantes, permissões, patrocinadores, chaveamento, batalhas |
| `BattleController.js` | Controle de batalhas: iniciar rounds, avançar bracket, computar votos, resultados |
| `ParticipationController.js` | Solicitações de participação, convites, aprovação/rejeição |
| `LeagueController.js` | CRUD de ligas, associação de campeonatos, ranking |
| `MasterSponsorController.js` | CRUD de patrocinadores Master (exclusivo superadmin) |

### Rotas (`backend/src/routes/api.js`)
Arquivo único que centraliza todas as rotas REST. Exemplos de grupos:
- `POST /api/auth/login`, `POST /api/auth/register`
- `GET/POST/PUT/DELETE /api/championships`
- `GET/POST /api/championships/:id/participants`
- `GET/POST /api/championships/:id/permissions`
- `GET/POST /api/battles`, `POST /api/battles/:id/vote`
- `GET/POST /api/leagues`
- `GET/POST /api/sponsors/master`

### Tempo Real (`backend/src/sockets/`)
Comunicação via Socket.io com salas isoladas por campeonato (`championship_${id}`):
- `start_battle_round` — DJ inicia um round
- `submit_vote` — Jurado envia nota
- `judge_confirmed` — Jurado confirma voto
- `battle_results` — Resultados enviados ao telão
- `advance_dancer` — MC/Apresentador avança dançarino no bracket

---

## 🖥️ 3. Frontend

**Tecnologia:** React + Vite  
**Entrada:** `frontend/src/main.jsx` → `App.jsx`  
**Roteamento:** Hash Routing via `window.location.hash` (sem React Router)  
**Porta padrão de dev:** 5173

### Estrutura de pastas

```
frontend/src/
├── main.jsx                # Ponto de entrada React
├── App.jsx                 # Roteador principal por hash + VersionBadge global
├── App.css                 # Estilos globais da aplicação
├── index.css               # Variáveis CSS (design tokens: cores, fontes, sombras)
├── components/             # Componentes reutilizáveis
│   ├── VersionBadge.jsx    # Insígnia flutuante de versão (canto inferior esquerdo)
│   ├── ConfirmModal.jsx    # Modal de confirmação genérico
│   ├── PhotoUpload.jsx     # Componente de upload de foto
│   └── SponsorHeaderSlider.jsx # Slider de patrocinadores no cabeçalho
├── views/                  # Telas/páginas da aplicação
│   ├── Auth.jsx            # Landing page + Login + Cadastro
│   ├── Dashboard.jsx       # Painel principal do creator/admin
│   ├── ChampionshipDetails.jsx # Tela de detalhes e gerência do campeonato
│   ├── AdminPanel.jsx      # Painel exclusivo do superadmin
│   ├── Finance.jsx         # Módulo financeiro do campeonato
│   ├── Presenter.jsx       # Interface do Apresentador (MC Principal)
│   ├── Mc.jsx              # Interface do MC
│   ├── Dj.jsx              # Interface do DJ
│   ├── Judge.jsx           # Interface de votação dos Jurados
│   ├── Dancer.jsx          # Painel do Dançarino/Competidor
│   ├── Telao.jsx           # Tela do Telão (TV do público)
│   ├── Production.jsx      # Interface da Produção/Staff
│   ├── LeagueDetails.jsx   # Detalhes e ranking de liga
│   └── CompleteRegistration.jsx # Completar cadastro após primeiro login
├── context/                # Context API do React (estado global: token, usuário)
└── utils/                  # Utilitários (ex: getImgUrl para URLs de imagem)
```

### Roteamento (`App.jsx`)
O hash da URL define qual view é renderizada:

| Hash | View |
|---|---|
| `#/` ou vazio | `Auth.jsx` (landing + login) |
| `#dashboard` | `Dashboard.jsx` |
| `#championship/:id` | `ChampionshipDetails.jsx` |
| `#finance/:id` | `Finance.jsx` |
| `#presenter/:id` | `Presenter.jsx` |
| `#mc/:id` | `Mc.jsx` |
| `#dj/:id` | `Dj.jsx` |
| `#judge/:id` | `Judge.jsx` |
| `#dancer/:id` | `Dancer.jsx` |
| `#telao/:id` | `Telao.jsx` |
| `#production/:id` | `Production.jsx` |
| `#admin` | `AdminPanel.jsx` |

### Componente de Versão (`VersionBadge.jsx`)
- Posição: **fixo no canto inferior esquerdo** (`position: fixed`, `bottom: 10px`, `left: 10px`)
- Estilo: fundo escuro semitransparente com blur, borda âmbar
- Exibe: `ver 0.02 | Desenvolvido por: BoxHoney`
- Incluído diretamente no `App.jsx` para aparecer em todas as telas

---

## 📋 4. Controle de Versão e Documentação (`/rg`)

```
rg/
├── regras.md     # Regras obrigatórias que devem ser seguidas em cada alteração
├── versao.md     # Registro numerado e datado de cada alteração feita
├── Doc.md        # Documentação oficial completa do sistema
├── codigo.md     # Este arquivo — estrutura técnica detalhada do código
└── historico.md  # Histórico de versões (gerado ao atingir 10 linhas em versao.md)
```

### Fluxo de controle de versão (conforme `regras.md`)
1. **A cada alteração** → adicionar linha numerada em `versao.md`
2. **A cada 10 linhas** em `versao.md` → mover para `historico.md`, incrementar versão (`ver 0.02` → `ver 0.03`), atualizar `Doc.md` e `VersionBadge.jsx`, fazer commit Git

---

## 🐳 5. Docker e Deploy

**Arquivo:** `docker-compose.yml` na raiz  
- Sobe backend (Node.js) e frontend (Vite preview ou Nginx)
- Backend detecta automaticamente o IP da máquina na rede local para gerar QR Codes funcionais sem internet

---

## 🔐 6. Autenticação e Segurança

- **JWT** gerado no login, armazenado no `localStorage` do browser
- **bcryptjs** para hash de senhas
- Middleware `verifyToken` protege todas as rotas privadas
- Middleware `isAdmin`/`isSuperAdmin` para rotas exclusivas
- Roles em português: `superadmin`, `creator`, `dancer`/`dancarino`, `judge`/`jurado`, `dj`, `mc`/`apresentador`, `producao`, `patrocinador`
