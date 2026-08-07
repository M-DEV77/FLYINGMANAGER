# ðŸ† FlyingManager - DocumentaÃ§Ã£o Oficial do Sistema (Doc.md)

> **VersÃ£o da AplicaÃ§Ã£o:** `ver 0.05`  
> **Desenvolvido por:** `BoxHoney`  
> **Data de AtualizaÃ§Ã£o:** Agosto de 2026  

---

## ðŸ“‹ 1. VisÃ£o Geral do Projeto

O **FlyingManager** Ã© uma plataforma completa e de alta performance para a **gestÃ£o de campeonatos de danÃ§a (estilo battle)** com operaÃ§Ã£o 100% em tempo real. O sistema foi desenvolvido para cobrir todo o ciclo de vida dos eventos de danÃ§a:
- CriaÃ§Ã£o e configuraÃ§Ã£o de campeonatos e ligas.
- InscriÃ§Ã£o e onboarding de competidores via QR Code.
- Gerenciamento de equipe (Jurados, DJs, MCs, Staff/ProduÃ§Ã£o) e compartilhamento de permissÃµes com colaboradores.
- OperaÃ§Ã£o em tempo real das batalhas (cronÃ´metro, som, chaveamento, transmissÃ£o no telÃ£o).
- VotaÃ§Ã£o via dispositivos mÃ³veis (celulares dos jurados via Wi-Fi local).
- MÃ³dulo financeiro completo (inscriÃ§Ãµes, patrocÃ­nios Master e locais, cachÃªs, rateios e relatÃ³rios).
- Sistema de planos de utilizaÃ§Ã£o da aplicaÃ§Ã£o baseado no tamanho do chaveamento do evento.
- Landing Page interativa com guia passo a passo antes do login.

---

## ðŸ› ï¸ 2. Stack TecnolÃ³gica e Arquitetura

### Backend (`/backend`)
- **Runtime & Framework:** Node.js + Express
- **Banco de Dados:** SQLite (banco local em arquivo `database.sqlite`)
- **ORM:** Sequelize
- **Tempo Real:** Socket.io
- **AutenticaÃ§Ã£o:** JWT (`jsonwebtoken`) + Hashing seguro com `bcryptjs`
- **Uploads de MÃ­dia:** `multer` (armazenamento estÃ¡tico na pasta `/uploads`)

### Frontend (`/frontend`)
- **Framework:** React + Vite
- **WebSockets Client:** `Socket.io-client`
- **Ãcones:** `lucide-react`
- **GeraÃ§Ã£o de QR Codes:** `qrcode` (execuÃ§Ã£o 100% offline no client)
- **Roteamento:** Hash Routing (`window.location.hash`) sem dependÃªncias externas pesadas

---

## ðŸ‘¥ 3. Perfis de UsuÃ¡rios (Roles), PermissÃµes e Planos

As roles no banco de dados e nos componentes de formulÃ¡rio **sÃ£o obrigatoriamente mantidas em portuguÃªs**:

1. **`superadmin`**: Acesso irrestrito. Gerencia todos os usuÃ¡rios, aprova solicitaÃ§Ãµes de novos criadores, libera planos de chaveamento e gerencia os Patrocinadores Master globais (`#admin`).
2. **`creator`**: Organizador/Criador de eventos. Pode criar campeonatos (respeitando o limite de seu plano), ligas, gerenciar participantes, cadastrar patrocinadores locais e compartilhar permissÃµes com colaboradores.
3. **`dancer` / `dancarino`**: Competidor. Acessa o painel de participante (`#dancarino/`), gerencia seu perfil artÃ­stico (fotos, biografia, crew), acompanha suas batalhas e chaveamentos.
4. **`judge` / `jurado`**: Jurado da competiÃ§Ã£o. Acessa a tela mÃ³vel de votaÃ§Ã£o (`#jurado/` / `#judge/`) com sliders para julgar os rounds em tempo real.
5. **`dj`**: Disc Jockey. Acessa a mesa de controle musical (`#dj/`), iniciando rounds, soltando trilhas e enviando sinais para o telÃ£o.
6. **`mc` / `apresentador`**: Mestre de CerimÃ´nias / Apresentador. Controla a ordem das batalhas (`#apresentador/` / `#presenter/`), faz o avanÃ§o de danÃ§arinos e aciona gatilhos no telÃ£o.
7. **`producao`**: Equipe de staff (apoio, seguranÃ§a, coordenador de palco). Acompanha escala e cachÃªs.
8. **`patrocinador`**: Apoiadores e marcas associadas aos campeonatos.

### Sistema de Planos de UtilizaÃ§Ã£o
- **Plano Tamanho 4**: GrÃ¡tis (sem eliminatÃ³ria).
- **Plano Tamanho 8**: PreÃ§o R$ 200,00.
- **Plano Tamanho 16+**: PreÃ§o R$ 450,00 (ou Acesso Ilimitado).
- O `superadmin` possui seletor no painel administrativo (`#admin`) para alterar e liberar instantaneamente os planos de qualquer usuÃ¡rio.

---

## ðŸ—„ï¸ 4. Modelos do Banco de Dados (14 Entidades)

- **`Usuario`**: Tabela unificada de dados de conta e perfil artÃ­stico global (`nome`, `email`, `senha_hash`, `role`, `foto_url`, `apelido`, `nome_artistico`, `crew_grupo`, `idade`, `altura`, `peso`, `nacionalidade`, `resumo_artistico`, `plano_max_chaveamento`, `plano_status`).
- **`Campeonato`**: Torneio. ContÃ©m configuraÃ§Ãµes de disputa (`formato_disputa` 1x1 a 8x8), tamanho do chaveamento (`tamanho_chaveamento`), arte de fundo (`arte_url`), cores dos lados (`cor_lado_a`, `cor_lado_b`), preÃ§os e regras financeiras.
- **`CampeonatoPermissao`**: Tabela associativa de colaboradores autorizados a gerenciar determinado campeonato (`campeonato_id`, `usuario_id`, `permissao`).
- **`CampeonatoParticipante`**: Tabela associativa entre `Campeonato` e `Usuario`. Armazena o status da inscriÃ§Ã£o, isenÃ§Ã£o de taxa, cachÃª contratado e a flag `is_bypass` (vaga direta no chaveamento).
- **`Batalha`**: Batalha individual ou em grupo. Pode pertencer Ã  fase `eliminatoria` ou `chaves`, mantendo o `status`, `round_atual` e `bracket_slot`.
- **`BatalhaParticipante`**: AssociaÃ§Ã£o entre `Batalha` e `Usuario`, registrando pontuaÃ§Ãµes acumuladas e a posiÃ§Ã£o do DanÃ§arino no Lado A ou Lado B.
- **`Voto`**: Registro detalhado da nota dada por um `jurado` a um `dancarino` em determinado `round_numero`. Armazena as notas dos 3 critÃ©rios: **Corpo**, **Mente** e **Alma**.
- **`Liga` & `LigaCampeonato`**: Permite agrupar vÃ¡rios campeonatos em uma liga com ranking geral.
- **`LigaPontuacao`**: Pontos acumulados por cada danÃ§arino ao longo dos campeonatos da liga.
- **`Sponsor` & `CampeonatoPatrocinador`**: Cadastro de apoiadores. ContÃ©m a flag `is_master` para patrocÃ­nios globais exibidos em todos os eventos.
- **`SolicitacaoParticipacao`**: Pedidos e convites de participaÃ§Ã£o em campeonatos.
- **`SolicitacaoCreator`**: SolicitaÃ§Ã£o de upgrade de conta para o papel de Criador.

---

## âš¡ 5. OperaÃ§Ã£o em Tempo Real (Socket.io)

A comunicaÃ§Ã£o em tempo real funciona atravÃ©s de salas isoladas por campeonato (`championship_${id}`):

1. **InÃ­cio do Round (DJ):** O DJ dispara `start_battle_round`, que altera o status da batalha para `ativa`, inicia a contagem do tempo no telÃ£o e acorda a tela dos jurados.
2. **VotaÃ§Ã£o dos Jurados (Jurados):** Durante a execuÃ§Ã£o do round, cada jurado ajusta os sliders de **Corpo**, **Mente** e **Alma** (de 0 a 10) e submete o voto (`submit_vote`).
3. **Gate de ConfirmaÃ§Ã£o (Gate Mechanism):** O sistema exige que os jurados confirmem o voto (`judge_confirmed`). O painel do MC exibe o status em tempo real e bloqueia o avanÃ§o automÃ¡tico para o prÃ³ximo danÃ§arino atÃ© que todas as notas sejam validadas.
4. **RetÃ¢ngulos de Resultados no TelÃ£o:** Na tela de encerramento da batalha (`battle_results`), o sistema compara round a round os pontos somados por cada jurado. O danÃ§arino vencedor do round ganha retÃ¢ngulos pintados com a cor do seu lado (`cor_lado_a` ou `cor_lado_b`), exibindo graficamente o resultado no telÃ£o.

---

## âš™ï¸ 6. Funcionalidades NotÃ¡veis

- **InsÃ­gnia Flutuante Global de VersÃ£o**: Localizada no canto inferior esquerdo em todas as telas (`ver 0.02` | `Desenvolvido por: BoxHoney`).
- **Landing Page Interativa**: ApresentaÃ§Ã£o prÃ©-login com animaÃ§Ãµes de rolagem, explicaÃ§Ã£o passo a passo do sistema e formulÃ¡rio de acesso ao final.
- **Gerenciamento de Colaboradores de Campeonato**: BotÃ£o para o criador conceder permissÃµes a outros usuÃ¡rios para manipularem e gerenciarem o torneio.
- **PatrocÃ­nio Master Global**: Gerenciamento exclusivo do `superadmin` com exibiÃ§Ã£o automÃ¡tica e destaque visual em todos os campeonatos.
- **Planos por Tamanho do Chaveamento**: ValidaÃ§Ã£o e controle dinÃ¢mico dos limites de chaveamento (4, 8, 16+) conforme liberaÃ§Ã£o realizada no Painel Administrativo.
- **Vagas Diretas (Bypass Dancers)**: Permite que competidores convidados entrem direto na Ã¡rvore do chaveamento final sem passar pela fase eliminatÃ³ria.
- **Conectividade LAN & QR Code Offline**: O backend detecta automaticamente o IP real da mÃ¡quina na rede Wi-Fi local, gerando links e QR Codes funcionais sem depender de APIs externas.

---

## ðŸ“œ 7. HistÃ³rico de AtualizaÃ§Ãµes do Sistema

### VersÃ£o 0.03 â€” AtualizaÃ§Ã£o Atual (Desenvolvido por: BoxHoney)
- **SeÃ§Ãµes em Menu de Abas**: As seÃ§Ãµes "SolicitaÃ§Ãµes e Convites", "Participantes e Equipe" e "Patrocinadores / Apoios" na tela de detalhes do campeonato foram reorganizadas como abas horizontais, economizando espaÃ§o vertical.
- **BotÃµes Compactados**: BotÃµes de aÃ§Ã£o da tela de detalhes do campeonato foram reorganizados em linha Ãºnica com tamanho reduzido.
- **RemoÃ§Ã£o de GerÃªncia & Testes**: BotÃ£o e modal de GerÃªncia & Testes removidos da interface.
- **VersionBadge atualizado**: Movido para canto inferior direito, com link para marceloolimpio.com.br, tamanho reduzido.
- **ConfiguraÃ§Ã£o do Antigravity**: Arquivo `.agents/AGENTS.md` criado com regras obrigatÃ³rias para o assistente seguir automaticamente.
- **AtualizaÃ§Ã£o para `ver 0.03`**: Atualizados os componentes de versÃ£o (`VersionBadge.jsx`) e este documento oficial (`Doc.md`).

### VersÃ£o 0.02 â€” AtualizaÃ§Ã£o Anterior (Desenvolvido por: BoxHoney)
- **InsÃ­gnia de CrÃ©ditos e VersÃ£o**: Implementado o componente flutuante no canto esquerdo da aplicaÃ§Ã£o exibindo `ver 0.01 | Desenvolvido por: BoxHoney`.
- **CorreÃ§Ã£o Completa das Rotas de Imagem**: Atualizado o utilitÃ¡rio `getImgUrl` e componentes frontend para resolver mÃ­dias estÃ¡ticas e uploads tanto localmente quanto na VPS.
- **DocumentaÃ§Ã£o Unificada (`Doc.md`)**: ConsolidaÃ§Ã£o integral dos arquivos de documentaÃ§Ã£o do sistema.
