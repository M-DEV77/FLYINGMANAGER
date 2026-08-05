# 🏆 FlyingManager - Documentação Oficial do Sistema (Doc.md)

> **Versão da Aplicação:** `ver 0.01`  
> **Desenvolvido por:** `BoxHoney`  
> **Data de Atualização:** Agosto de 2026  

---

## 📋 1. Visão Geral do Projeto

O **FlyingManager** é uma plataforma completa e de alta performance para a **gestão de campeonatos de dança (estilo battle)** com operação 100% em tempo real. O sistema foi desenvolvido para cobrir todo o ciclo de vida dos eventos de dança:
- Criação e configuração de campeonatos e ligas.
- Inscrição e onboarding de competidores via QR Code.
- Gerenciamento de equipe (Jurados, DJs, MCs, Staff/Produção).
- Operação em tempo real das batalhas (cronômetro, som, chaveamento, transmissão no telão).
- Votação via dispositivos móveis (celulares dos jurados via Wi-Fi local).
- Módulo financeiro completo (inscrições, patrocínios, cachês, rateios e relatórios).

---

## 🛠️ 2. Stack Tecnológica e Arquitetura

### Backend (`/backend`)
- **Runtime & Framework:** Node.js + Express
- **Banco de Dados:** SQLite (banco local em arquivo `database.sqlite`)
- **ORM:** Sequelize
- **Tempo Real:** Socket.io
- **Autenticação:** JWT (`jsonwebtoken`) + Hashing seguro com `bcryptjs`
- **Uploads de Mídia:** `multer` (armazenamento estático na pasta `/uploads`)

### Frontend (`/frontend`)
- **Framework:** React + Vite
- **WebSockets Client:** `Socket.io-client`
- **Ícones:** `lucide-react`
- **Geração de QR Codes:** `qrcode` (execução 100% offline no client)
- **Roteamento:** Hash Routing (`window.location.hash`) sem dependências externas pesadas

### Estrutura de Diretórios
```
FLYINGMANAGER/
├── Doc.md                      # Documentação central unificada (este arquivo)
├── resumo_atualizacoes.md      # Histórico detalhado de atualizações
├── atulizaçoes.md              # Requisitos originais do cliente
├── docker-compose.yml          # Orquestração de containers em produção/VPS
├── backend/
│   ├── src/
│   │   ├── app.js              # Entry point + migrações dinâmicas de banco
│   │   ├── models/             # Modelos Sequelize (13 entidades)
│   │   ├── controllers/        # Controladores REST
│   │   ├── middlewares/        # Auth (JWT) e Upload (Multer)
│   │   ├── routes/api.js       # Rotas da API REST
│   │   └── sockets/battleSocket.js # Lógica de WebSockets em tempo real
│   └── uploads/                # Armazenamento estático de mídias (/uploads)
└── frontend/
    ├── src/
    │   ├── App.jsx             # Roteamento por hash e layout raiz
    │   ├── context/            # AuthContext, SocketContext, ModalContext
    │   ├── components/         # PhotoUpload, SponsorHeaderSlider, VersionBadge, etc.
    │   ├── utils/              # apiConfig.js e imageUrl.js (resolvedor dinâmico de mídias)
    │   └── views/              # 13 telas do sistema (Dashboard, Telao, Judge, Presenter, etc.)
```

---

## 👥 3. Perfis de Usuários (Roles) e Permissões

As roles no banco de dados e nos componentes de formulário **são obrigatoriamente mantidas em português** para alinhamento estrito entre frontend e backend:

1. **`superadmin`**: Acesso irrestrito. Gerencia todos os usuários, aprova solicitações de novos criadores de campeonatos e possui painel administrativo exclusivo (`#admin`).
2. **`creator`**: Organizador/Criador de eventos. Pode criar campeonatos, ligas, gerenciar participantes, cadastrar patrocinadores e visualizar relatórios financeiros.
3. **`dancer` / `dancarino`**: Competidor. Acessa o painel de participante (`#dancarino/`), gerencia seu perfil artístico (fotos, biografia, crew), acompanha suas batalhas e chaveamentos.
4. **`judge` / `jurado`**: Jurado da competição. Acessa a tela móvel de votação (`#jurado/` / `#judge/`) com sliders para julgar os rounds em tempo real.
5. **`dj`**: Disc Jockey. Acessa a mesa de controle musical (`#dj/`), iniciando rounds, soltando trilhas e enviando sinais para o telão.
6. **`mc` / `apresentador`**: Mestre de Cerimônias / Apresentador. Controla a ordem das batalhas (`#apresentador/` / `#presenter/`), faz o avanço de dançarinos e aciona gatilhos no telão.
7. **`producao`**: Equipe de staff (apoio, segurança, coordenador de palco). Acompanha escala e cachês.
8. **`patrocinador`**: Apoiadores e marcas associadas aos campeonatos.

---

## 🗄️ 4. Modelos do Banco de Dados (13 Entidades)

- **`Usuario`**: Tabela unificada de dados de conta e perfil artístico global (`nome`, `email`, `senha_hash`, `role`, `foto_url`, `apelido`, `nome_artistico`, `crew_grupo`, `idade`, `altura`, `peso`, `nacionalidade`, `resumo_artistico`).
- **`Campeonato`**: Torneio. Contém configurações de disputa (`formato_disputa` 1x1 a 8x8), tamanho do chaveamento (`tamanho_chaveamento`), arte de fundo (`arte_url`), cores dos lados (`cor_lado_a`, `cor_lado_b`), preços e regras financeiras.
- **`CampeonatoParticipante`**: Tabela associativa entre `Campeonato` e `Usuario`. Armazena o status da inscrição, isenção de taxa, cachê contratado e a flag `is_bypass` (vaga direta no chaveamento).
- **`Batalha`**: Batalha individual ou em grupo. Pode pertencer à fase `eliminatoria` ou `chaves`, mantendo o `status`, `round_atual` e `bracket_slot`.
- **`BatalhaParticipante`**: Associação entre `Batalha` e `Usuario`, registrando pontuações acumuladas e a posição do Dançarino no Lado A ou Lado B.
- **`Voto`**: Registro detalhado da nota dada por um `jurado` a um `dancarino` em determinado `round_numero`. Armazena as notas dos 3 critérios: **Corpo**, **Mente** e **Alma**.
- **`Liga` & `LigaCampeonato`**: Permite agrupar vários campeonatos em uma liga com ranking geral.
- **`LigaPontuacao`**: Pontos acumulados por cada dançarino ao longo dos campeonatos da liga.
- **`Sponsor` & `CampeonatoPatrocinador`**: Cadastro e associação de marcas patrocinadoras com detalhes do tipo de apoio (financeiro/material) e logo.
- **`SolicitacaoParticipacao`**: Pedidos e convites de participação em campeonatos.
- **`SolicitacaoCreator`**: Solicitação de upgrade de conta para o papel de Criador.

---

## ⚡ 5. Operação em Tempo Real (Socket.io)

A comunicação em tempo real funciona através de salas isoladas por campeonato (`championship_${id}`):

1. **Início do Round (DJ):** O DJ dispara `start_battle_round`, que altera o status da batalha para `ativa`, inicia a contagem do tempo no telão e acorda a tela dos jurados.
2. **Votação dos Jurados (Jurados):** Durante a execução do round, cada jurado ajusta os sliders de **Corpo**, **Mente** e **Alma** (de 0 a 10) e submete o voto (`submit_vote`).
3. **Gate de Confirmação (Gate Mechanism):** O sistema exige que os jurados confirmem o voto (`judge_confirmed`). O painel do MC exibe o status em tempo real e bloqueia o avanço automático para o próximo dançarino até que todas as notas sejam validadas (com opção de avanço forçado em caso de exceção).
4. **Retângulos de Resultados no Telão:** Na tela de encerramento da batalha (`battle_results`), o sistema compara round a round os pontos somados por cada jurado. O dançarino vencedor do round ganha retângulos pintados com a cor do seu lado (`cor_lado_a` ou `cor_lado_b`), exibindo graficamente o resultado no telão.

---

## ⚙️ 6. Funcionalidades Notáveis

- **Insígnia Flutuante Global de Versão**: Localizada no canto inferior esquerdo em todas as telas (`ver 0.01` | `Desenvolvido por: BoxHoney`).
- **Formatos Flexíveis de Disputa**: Suporta confrontos de 1x1, 2x2, 3x3, 4x4, 5x5, 6x6, 7x7 e 8x8.
- **Vagas Diretas (Bypass Dancers)**: Permite que competidores convidados entrem direto na árvore do chaveamento final sem passar pela fase eliminatória.
- **Conectividade LAN & QR Code Offline**: O backend detecta automaticamente o IP real da máquina na rede Wi-Fi local, gerando links e QR Codes que funcionam perfeitamente nos celulares dos participantes e jurados sem depender de APIs externas.
- **Módulo Financeiro Integrado**: Calcula receitas (inscrições + patrocínios), despesas (cachês de produção/jurados/DJs/MCs), impostos e divisão por rateio ou prêmio fixo.
- **Resolvedor Dinâmico de Mídias (`imageUrl.js`)**: Trata e normaliza rotas de imagens de usuários, fundos de telão e patrocinadores, higienizando URLs antigas gravadas com `http://localhost:5000/uploads/...` ou IPs locais para funcionar sem falhas na VPS com proxy reverso Nginx.

---

## 📜 7. Histórico de Atualizações do Sistema

### Versão 0.01 — Atualização Recente (Desenvolvido por: BoxHoney)
- **Insígnia de Créditos e Versão**: Implementado o componente flutuante no canto esquerdo da aplicação exibindo `ver 0.01 | Desenvolvido por: BoxHoney`.
- **Correção Completa das Rotas de Imagem**: Atualizado o utilitário `getImgUrl` e todos os componentes frontend (`Telao`, `ChampionshipDetails`, `Presenter`, `Dashboard`, `Dancer`, `CompleteRegistration`, `PhotoUpload`, `SponsorHeaderSlider`) para resolver imagens estáticas e uploads tanto localmente quanto na VPS.
- **Ajuste na Rota de Upload do Backend**: Alterado o retorno da rota `POST /api/upload` para enviar o caminho relativo `/uploads/...`, prevenindo a gravação de domínios ou portas estáticas no banco de dados.
- **Documentação Unificada (`Doc.md`)**: Consolidação e resumo integral de todos os arquivos de documentação (`sobre.md`, `DOCUMENTACAO_PROJETO.md`, `Document.md`, `resumo_atualizacoes.md`, `atulizaçoes.md`, `README.md`) no arquivo centralizado `Doc.md`.

### Atualizações Anteriores (R-01 & R-02)
- Criação das telas de espera dinâmicas por role (Dançarino, Jurado, DJ, MC, Produção).
- Suporte a múltiplos formatos de disputa (1x1 até 8x8).
- Adição da transmissão ao vivo via câmera de celular no fundo do telão.
- Scoreboard e retângulos de votação individual por jurado ao final de cada round.
- Onboarding de participantes com cadastro acelerado via e-mail + QR Code no telão.
