# 🏆 FlyingManager - Documentação Oficial do Sistema (Doc.md)

> **Versão da Aplicação:** `ver 0.04`  
> **Desenvolvido por:** `BoxHoney`  
> **Data de Atualização:** Agosto de 2026  

---

## 📋 1. Visão Geral do Projeto

O **FlyingManager** é uma plataforma completa e de alta performance para a **gestão de campeonatos de dança (estilo battle)** com operação 100% em tempo real. O sistema foi desenvolvido para cobrir todo o ciclo de vida dos eventos de dança:
- Criação e configuração de campeonatos e ligas.
- Inscrição e onboarding de competidores via QR Code.
- Gerenciamento de equipe (Jurados, DJs, MCs, Staff/Produção) e compartilhamento de permissões com colaboradores.
- Operação em tempo real das batalhas (cronômetro, som, chaveamento, transmissão no telão).
- Votação via dispositivos móveis (celulares dos jurados via Wi-Fi local).
- Módulo financeiro completo (inscrições, patrocínios Master e locais, cachês, rateios e relatórios).
- Sistema de planos de utilização da aplicação baseado no tamanho do chaveamento do evento.
- Landing Page interativa com guia passo a passo antes do login.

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

---

## 👥 3. Perfis de Usuários (Roles), Permissões e Planos

As roles no banco de dados e nos componentes de formulário **são obrigatoriamente mantidas em português**:

1. **`superadmin`**: Acesso irrestrito. Gerencia todos os usuários, aprova solicitações de novos criadores, libera planos de chaveamento e gerencia os Patrocinadores Master globais (`#admin`).
2. **`creator`**: Organizador/Criador de eventos. Pode criar campeonatos (respeitando o limite de seu plano), ligas, gerenciar participantes, cadastrar patrocinadores locais e compartilhar permissões com colaboradores.
3. **`dancer` / `dancarino`**: Competidor. Acessa o painel de participante (`#dancarino/`), gerencia seu perfil artístico (fotos, biografia, crew), acompanha suas batalhas e chaveamentos.
4. **`judge` / `jurado`**: Jurado da competição. Acessa a tela móvel de votação (`#jurado/` / `#judge/`) com sliders para julgar os rounds em tempo real.
5. **`dj`**: Disc Jockey. Acessa a mesa de controle musical (`#dj/`), iniciando rounds, soltando trilhas e enviando sinais para o telão.
6. **`mc` / `apresentador`**: Mestre de Cerimônias / Apresentador. Controla a ordem das batalhas (`#apresentador/` / `#presenter/`), faz o avanço de dançarinos e aciona gatilhos no telão.
7. **`producao`**: Equipe de staff (apoio, segurança, coordenador de palco). Acompanha escala e cachês.
8. **`patrocinador`**: Apoiadores e marcas associadas aos campeonatos.

### Sistema de Planos de Utilização
- **Plano Tamanho 4**: Grátis (sem eliminatória).
- **Plano Tamanho 8**: Preço R$ 200,00.
- **Plano Tamanho 16+**: Preço R$ 450,00 (ou Acesso Ilimitado).
- O `superadmin` possui seletor no painel administrativo (`#admin`) para alterar e liberar instantaneamente os planos de qualquer usuário.

---

## 🗄️ 4. Modelos do Banco de Dados (14 Entidades)

- **`Usuario`**: Tabela unificada de dados de conta e perfil artístico global (`nome`, `email`, `senha_hash`, `role`, `foto_url`, `apelido`, `nome_artistico`, `crew_grupo`, `idade`, `altura`, `peso`, `nacionalidade`, `resumo_artistico`, `plano_max_chaveamento`, `plano_status`).
- **`Campeonato`**: Torneio. Contém configurações de disputa (`formato_disputa` 1x1 a 8x8), tamanho do chaveamento (`tamanho_chaveamento`), arte de fundo (`arte_url`), cores dos lados (`cor_lado_a`, `cor_lado_b`), preços e regras financeiras.
- **`CampeonatoPermissao`**: Tabela associativa de colaboradores autorizados a gerenciar determinado campeonato (`campeonato_id`, `usuario_id`, `permissao`).
- **`CampeonatoParticipante`**: Tabela associativa entre `Campeonato` e `Usuario`. Armazena o status da inscrição, isenção de taxa, cachê contratado e a flag `is_bypass` (vaga direta no chaveamento).
- **`Batalha`**: Batalha individual ou em grupo. Pode pertencer à fase `eliminatoria` ou `chaves`, mantendo o `status`, `round_atual` e `bracket_slot`.
- **`BatalhaParticipante`**: Associação entre `Batalha` e `Usuario`, registrando pontuações acumuladas e a posição do Dançarino no Lado A ou Lado B.
- **`Voto`**: Registro detalhado da nota dada por um `jurado` a um `dancarino` em determinado `round_numero`. Armazena as notas dos 3 critérios: **Corpo**, **Mente** e **Alma**.
- **`Liga` & `LigaCampeonato`**: Permite agrupar vários campeonatos em uma liga com ranking geral.
- **`LigaPontuacao`**: Pontos acumulados por cada dançarino ao longo dos campeonatos da liga.
- **`Sponsor` & `CampeonatoPatrocinador`**: Cadastro de apoiadores. Contém a flag `is_master` para patrocínios globais exibidos em todos os eventos.
- **`SolicitacaoParticipacao`**: Pedidos e convites de participação em campeonatos.
- **`SolicitacaoCreator`**: Solicitação de upgrade de conta para o papel de Criador.

---

## ⚡ 5. Operação em Tempo Real (Socket.io)

A comunicação em tempo real funciona através de salas isoladas por campeonato (`championship_${id}`):

1. **Início do Round (DJ):** O DJ dispara `start_battle_round`, que altera o status da batalha para `ativa`, inicia a contagem do tempo no telão e acorda a tela dos jurados.
2. **Votação dos Jurados (Jurados):** Durante a execução do round, cada jurado ajusta os sliders de **Corpo**, **Mente** e **Alma** (de 0 a 10) e submete o voto (`submit_vote`).
3. **Gate de Confirmação (Gate Mechanism):** O sistema exige que os jurados confirmem o voto (`judge_confirmed`). O painel do MC exibe o status em tempo real e bloqueia o avanço automático para o próximo dançarino até que todas as notas sejam validadas.
4. **Retângulos de Resultados no Telão:** Na tela de encerramento da batalha (`battle_results`), o sistema compara round a round os pontos somados por cada jurado. O dançarino vencedor do round ganha retângulos pintados com a cor do seu lado (`cor_lado_a` ou `cor_lado_b`), exibindo graficamente o resultado no telão.

---

## ⚙️ 6. Funcionalidades Notáveis

- **Insígnia Flutuante Global de Versão**: Localizada no canto inferior esquerdo em todas as telas (`ver 0.02` | `Desenvolvido por: BoxHoney`).
- **Landing Page Interativa**: Apresentação pré-login com animações de rolagem, explicação passo a passo do sistema e formulário de acesso ao final.
- **Gerenciamento de Colaboradores de Campeonato**: Botão para o criador conceder permissões a outros usuários para manipularem e gerenciarem o torneio.
- **Patrocínio Master Global**: Gerenciamento exclusivo do `superadmin` com exibição automática e destaque visual em todos os campeonatos.
- **Planos por Tamanho do Chaveamento**: Validação e controle dinâmico dos limites de chaveamento (4, 8, 16+) conforme liberação realizada no Painel Administrativo.
- **Vagas Diretas (Bypass Dancers)**: Permite que competidores convidados entrem direto na árvore do chaveamento final sem passar pela fase eliminatória.
- **Conectividade LAN & QR Code Offline**: O backend detecta automaticamente o IP real da máquina na rede Wi-Fi local, gerando links e QR Codes funcionais sem depender de APIs externas.

---

## 📜 7. Histórico de Atualizações do Sistema

### Versão 0.03 — Atualização Atual (Desenvolvido por: BoxHoney)
- **Seções em Menu de Abas**: As seções "Solicitações e Convites", "Participantes e Equipe" e "Patrocinadores / Apoios" na tela de detalhes do campeonato foram reorganizadas como abas horizontais, economizando espaço vertical.
- **Botões Compactados**: Botões de ação da tela de detalhes do campeonato foram reorganizados em linha única com tamanho reduzido.
- **Remoção de Gerência & Testes**: Botão e modal de Gerência & Testes removidos da interface.
- **VersionBadge atualizado**: Movido para canto inferior direito, com link para marceloolimpio.com.br, tamanho reduzido.
- **Configuração do Antigravity**: Arquivo `.agents/AGENTS.md` criado com regras obrigatórias para o assistente seguir automaticamente.
- **Atualização para `ver 0.03`**: Atualizados os componentes de versão (`VersionBadge.jsx`) e este documento oficial (`Doc.md`).

### Versão 0.02 — Atualização Anterior (Desenvolvido por: BoxHoney)
- **Insígnia de Créditos e Versão**: Implementado o componente flutuante no canto esquerdo da aplicação exibindo `ver 0.01 | Desenvolvido por: BoxHoney`.
- **Correção Completa das Rotas de Imagem**: Atualizado o utilitário `getImgUrl` e componentes frontend para resolver mídias estáticas e uploads tanto localmente quanto na VPS.
- **Documentação Unificada (`Doc.md`)**: Consolidação integral dos arquivos de documentação do sistema.
