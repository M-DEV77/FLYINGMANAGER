

Tenho contexto suficiente para fornecer uma análise abrangente. Aqui está a análise completa do projeto **FLYINGMANAGER**:

---

# 🎯 Análise Completa do Projeto FLYINGMANAGER

## 📋 Visão Geral

O **FLYINGMANAGER** é um sistema de **gestão de campeonatos de dança (battle)** com operação em tempo real, projetado para gerenciar todo o ciclo de vida de competições: criação, inscrição, batalhas, votação, exibição ao público (telão), financeiro e ligas.

**Domínio**: Competições de dança estilo *battle* (1x1 até 8x8), com eliminatórias + chaveamento, jurados que avaliam em 3 critérios (Corpo, Mente, Alma), DJs, MCs e produção.

---

## 🛠️ Stack Tecnológica

### Backend (backend)
| Tecnologia | Versão | Função |
|---|---|---|
| **Node.js + Express** | 4.19.2 | Framework HTTP |
| **Sequelize ORM** | 3.30.0 | ORM para SQLite |
| **SQLite** | 5.1.7 | Banco de dados (arquivo local) |
| **Socket.io** | 4.7.5 | WebSockets para tempo real |
| **JWT (jsonwebtoken)** | 9.0.2 | Autenticação stateless |
| **bcryptjs** | 2.4.3 | Hash de senhas |
| **multer** | 2.2.0 | Upload de imagens |
| **cors / dotenv** | — | Configuração |

### Frontend (frontend)
| Tecnologia | Versão | Função |
|---|---|---|
| **React** | 19.2.7 | UI |
| **Vite** | 8.1.1 | Build/dev server |
| **Socket.io-client** | 4.7.5 | Cliente WebSocket |
| **lucide-react** | 0.378.0 | Ícones |
| **qrcode** | 1.5.4 | QR codes para telão |

---

## 🏗️ Arquitetura

**Padrão MVC clássico** com camada de **tempo real via Socket.io**:

```
backend/
├── src/
│   ├── app.js              # Entry point + migrations ALTER TABLE
│   ├── config/database.js  # Sequelize + SQLite
│   ├── models/             # 13 modelos Sequelize
│   ├── controllers/        # Auth, Championship, Battle, Participation, League
│   ├── middlewares/        # auth (JWT), upload (multer)
│   ├── routes/api.js       # Todas as rotas REST
│   └── sockets/battleSocket.js  # Eventos WebSocket
└── uploads/                # Arquivos estáticos servidos em /uploads

frontend/
└── src/
    ├── App.jsx             # Roteamento por hash (#rota)
    ├── context/            # AuthContext, SocketContext, ModalContext
    ├── views/              # 13 telas (Dashboard, Telao, Judge, Presenter, etc.)
    └── components/         # ConfirmModal, PhotoUpload
```

**Roteamento frontend**: baseado em `window.location.hash` (sem React Router), suportando aliases PT/EN (`#judge/` ↔ `#jurado/`).

---

## 🗄️ Modelo de Dados (13 entidades)

### Entidades Principais

```
Usuario (id, nome, email, senha_hash, role, foto_url, perfil artístico global)
  ├─ role: superadmin | creator | dancer | judge | dj | mc | production
  └─ perfil: apelido, nome_artistico, crew_grupo, idade, altura, peso, nacionalidade

Campeonato (criador_id → Usuario)
  ├─ config: formato_disputa (1x1..8x8), tamanho_chaveamento (4/8/16)
  ├─ tempo: tempo_round_segundos, tempo_intervalo_segundos
  ├─ rounds: quantidade_rounds_classificacao, quantidade_rounds_chaveamento
  ├─ financeiro: preco_inscricao, formato_premiacao (fixo/rateio), taxa_rateio_organizacao
  └─ visual: arte_url, cor_lado_a, cor_lado_b, status (aberto/andamento/encerrado)

CampeonatoParticipante (N:M Campeonato ↔ Usuario)
  ├─ role, sub_role (para produção), status_cadastro, status_pagamento
  ├─ cache_valor (cachê de staff/jurados)
  └─ is_bypass (vaga direta no chaveamento)

Batalha (campeonato_id)
  ├─ fase: eliminatoria | chaves
  ├─ status: pendente | ativa | encerrada
  └─ bracket_slot, round_atual, musica_atual

BatalhaParticipante (N:M Batalha ↔ Usuario) + score_acumulado

Voto (batalha_id, jurado_id, dancarino_id, round_numero)
  └─ nota_corpo, nota_mente, nota_alma, nota_total (DECIMAL 4,2)

Liga (criador_id) ↔ Campeonato (N:M via LigaCampeonato)
  └─ LigaPontuacao (ranking de dançarinos entre campeonatos)

Sponsor ↔ Campeonato (N:M via CampeonatoPatrocinador)
  └─ tipo_apoio, valor_apoio, descricao_ajuda

SolicitacaoParticipacao (dançarino ↔ campeonato, tipo: solicitacao|convite)
SolicitacaoCreator (usuário pede upgrade para creator)
```

### Relacionamentos-chave (de `models/index.js`)
- `Usuario.hasMany(Campeonato)` como `campeonatosCriados`
- `Campeonato.hasMany(CampeonatoParticipante)` como `participantes`
- `Batalha.hasMany(BatalhaParticipante)` como `competidores`
- `Voto.belongsTo(Usuario)` duplo: `jurado` + `dancarino`

---

## 👥 Perfis de Usuário e Permissões

| Role | Pode criar campeonato? | Acesso |
|---|---|---|
| **superadmin** | ✅ Tudo | Admin Panel, gerencia usuários e solicitações |
| **creator** | ✅ Sim | Cria campeonatos/ligas, gerencia participantes |
| **dancer** | ❌ (solicita) | Inscrição, vê battles, dashboard |
| **judge** | ❌ | Votação em tempo real (mobile) |
| **dj** | ❌ | Controla música e rounds |
| **mc** | ❌ | Apresentador, avança rounds |
| **production** | ❌ | Staff (sub_role: Coordenador, Segurança, etc.) |

**Fluxo de promoção a creator**: usuário comum → `POST /request-creator` → admin aprova via `PUT /admin/creator-requests/:id/respond`.

---

## ⚡ Fluxo em Tempo Real (Socket.io)

**Salas isoladas por campeonato**: `championship_${id}`

### Eventos principais (battleSocket.js):

```
DJ (start_battle_round)
  ├─ atualiza Batalha: status='ativa', round_atual, musica_atual
  ├─ emite 'round_notification' (aviso pré-round)
  ├─ emite 'round_started' (início com timer)
  └─ emite 'judge_confirmation_status' (todos pendentes)

Judge (submit_vote)
  └─ persiste Voto + emite 'vote_submitted' (tempo real)

Judge (judge_confirmed)
  └─ tracking in-memory: confirmations.set(`${battleId}:${entryIndex}`, {confirmed: Set, totalJudges})
  └─ emite 'judge_confirmation_status' atualizado

MC (next_entry)
  ├─ verifica se todos os jurados confirmaram (gate)
  ├─ se não: emite 'advance_blocked' (com pendingCount)
  ├─ se sim/force: emite 'entry_advanced' + novo 'judge_confirmation_status'
  └─ avança round_atual no banco
```

**Destaque**: existe um **gate de confirmação** — o MC não pode avançar para o próximo dançarino enquanto nem todos os jurados confirmarem a nota (com opção de "Forçar Avanço").

---

## 🎮 Fluxo de uma Batalha

1. **Criador** configura campeonato (formato, rounds, cores, arte)
2. **DJ** inicia round (`start_battle_round`) → telão mostra notificação
3. **Dançarino A** performa (timer conta)
4. **Jurados** enviam notas (Corpo/Mente/Alma) em tempo real
5. **Jurados** confirmam voto final (`judge_confirmed`)
6. **MC** avança para Dançarino B (gate de confirmação)
7. Repete até completar todos os rounds
8. Sistema calcula vencedor pela média de notas
9. **Telão** exibe resultado ao público + QR code para audiência

---

## 🧠 Lógica de Negócio Inteligente

### Geração de Chaveamento (`BattleController.generateBracket`)
- **Com eliminatórias**: ranqueia dançarinos pela média de notas, top N vão para o chaveamento
- **Sem eliminatórias**: pega os primeiros inscritos
- **Bypass dancers** (`is_bypass=true`) entram direto, sem depender de eliminatória
- **Seeding**: top 1 vs bottom N, top 2 vs bottom N-1, etc.
- Deleta chaveamentos anteriores antes de criar novos

### Detecção de IP LAN (`ChampionshipController.getDetails`)
Prioriza IPs reais sobre virtuais (VPN/WSL/Hyper-V):
```
192.168.x.x (Wi-Fi) > 10.x.x.x (LAN) > outros > 172.x.x.x (Docker/WSL)
```
Retorna `localIp` + `allLocalIps` para o telão exibir QR code acessível pela rede.

### Sistema de Votação
- 3 critérios: **Corpo** (técnica), **Mente** (criatividade), **Alma** (expressão)
- Média aritmética → `nota_total`
- Voto é único por `(batalha, round, jurado, dancarino)` — `findOrCreate`

---

## 💰 Módulo Financeiro

`GET /championships/:id/finance` retorna:
- **Receitas**: inscrições × preço + patrocínios
- **Despesas**: cachês (staff/jurados/DJs/MCs) + taxa de organização
- **Lucro líquido**: receitas - despesas
- **Impostos projetados**

Suporta dois formatos de premiação:
- **Fixo**: valor definido por posição
- **Rateio**: % sobre receita, descontada taxa da organização

---

## 🏆 Sistema de Ligas

Permite agrupar múltiplos campeonatos em uma **liga** com **ranking acumulado**:
- `LigaPontuacao`: registra pontos por dançarino em cada campeonato
- `GET /leagues/:id/ranking`: retorna top dançarinos da liga
- Suporta `colocacao` (1º, 2º, 3º...) por campeonato

---

## 🔐 Segurança e Autenticação

- **JWT** com expiração de 7 dias (armazenado em `localStorage` como `flyingmanager_token`)
- **bcrypt** para hash de senhas
- **Middleware `auth`**: valida token em rotas protegidas
- **Middleware `requireCreator` / `requireSuperAdmin`**: controle de role
- **Bloqueio de registro direto** para `creator`/`superadmin` (apenas via solicitação)

---

## 📱 Telas do Frontend (13 views)

| View | Função |
|---|---|
| **Dashboard** | Hub principal, lista campeonatos por role |
| **ChampionshipDetails** | Gestão completa (participantes, patrocinadores, financeiro) |
| **Telao** | Telão público com QR code, brackets, timer, votos ao vivo |
| **Judge** | Votação mobile (3 sliders) |
| **Presenter** | Controle do MC (avançar rounds, ver confirmações) |
| **Dj** | Controle de música e rounds |
| **Dancer** | Dashboard do dançarino |
| **Mc** | Painel do apresentador |
| **Production** | Info de staff (cachê, função) |
| **Finance** | Resumo financeiro do campeonato |
| **LeagueDetails** | Detalhes da liga + ranking |
| **AdminPanel** | Gestão de usuários e solicitações |
| **CompleteRegistration** | Onboarding via QR code (link de participante) |

---

## 🔄 Migrações e Compatibilidade

O app.js faz **migrações automáticas** via `ALTER TABLE` na inicialização:
- Adiciona colunas novas sem quebrar DB existente
- Migra roles de inglês → português (`dancer` → `dancarino`)
- Tudo silenciosamente tolerante a "coluna já existe"

---

## 🎨 Decisões de Design Notáveis

1. **Roles em português no banco** mas com aliases em inglês no frontend (compatibilidade retroativa)
2. **Perfil artístico global** no `Usuario` + **cópia por campeonato** em `CampeonatoParticipante` (permite override por evento)
3. **Tracking in-memory** para confirmações de jurados (rápido, mas perdido em restart — aceitável pois é estado efêmero)
4. **Hash routing** evita necessidade de configurar SPA fallback no backend
5. **Telão público** (sem auth) com QR code para a audiência acessar via celular
6. **Bypass dancers**: vagas diretas para convidados especiais/patrocinadores

---

## 🚀 Pontos Fortes

✅ Arquitetura clara e bem organizada (MVC)  
✅ Tempo real robusto com gate de confirmação  
✅ Sistema completo de papéis e permissões  
✅ Geração inteligente de chaveamentos  
✅ Módulo financeiro funcional  
✅ Suporte a ligas com ranking acumulado  
✅ Migrações automáticas (zero downtime)  
✅ Detecção inteligente de IP LAN  
✅ UX mobile-first para jurados e MCs  

---

## ⚠️ Possíveis Melhorias Futuras

- **Persistir confirmações** no banco (atualmente in-memory)
- **Histórico de batalhas** e replays
- **Notificações push** para dançarinos (solicitações, convites)
- **Exportação de relatórios** financeiros em PDF
- **Testes automatizados** (backend e frontend)
- **Internacionalização** (atualmente hardcoded em PT-BR)
- **Rate limiting** na API
- **Logs estruturados** para auditoria

---

## 📊 Resumo Executivo

| Aspecto | Avaliação |
|---|---|
| **Complexidade** | Média-alta |
| **Qualidade do código** | Boa, com padrões consistentes |
| **Cobertura funcional** | Muito completa (CRUD + tempo real + financeiro + ligas) |
| **Escalabilidade** | SQLite é gargalo para >100 usuários simultâneos |
| **Manutenibilidade** | Boa, mas faltam testes |
| **UX** | Bem pensada para uso em eventos ao vivo |

O **FLYINGMANAGER** é um sistema maduro e funcional para gestão de competições de dança, com diferenciais claros no fluxo em tempo real e na lógica de chaveamento. Está pronto para uso em eventos reais, com espaço para evolução em escalabilidade e cobertura de testes.