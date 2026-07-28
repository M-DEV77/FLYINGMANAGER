# FlyingManager - Documentação Oficial do Projeto

Este documento serve como guia para você (ou a próxima inteligência artificial) entender rapidamente a arquitetura, regras de negócio e integrações do projeto **FlyingManager**. Ele deve ser consultado antes de iniciar novas implementações para evitar quebra de funcionalidades e regressões.

---

## 1. Stack Tecnológica
- **Frontend:** React (roteamento com `react-router-dom`). Usa hooks nativos (`useState`, `useEffect`) e chamadas de API via `fetch`.
- **Backend:** Node.js + Express. O ponto de entrada principal é `backend/src/app.js`.
- **Banco de Dados:** SQLite (arquivo local `backend/src/database.sqlite`), acessado via o ORM **Sequelize**.
- **Comunicação em Tempo Real:** **Socket.io**. Vital para a sincronização de votos, telão e relógios.

---

## 2. Estrutura do Banco de Dados (Principais Modelos)
- **Usuario:** Perfil unificado global (Dançarinos, Jurados, DJs, MCs, Organização). Evita refazer o cadastro de dados artísticos (`nome_artistico`, `crew_grupo`, `idade`, etc.) a cada novo campeonato.
- **Campeonato:** Guarda configurações do torneio, como `tamanho_chaveamento` (vagas da chave), e as cores das esquipes (`cor_lado_a`, `cor_lado_b`).
- **CampeonatoParticipante:** Tabela associativa que vincula um `Usuario` a um `Campeonato`. Contém configurações específicas por torneio (ex: `is_bypass`, `cache_valor`, `status_pagamento`).
- **Batalha & BatalhaParticipante:** Armazenam o chaveamento/eliminatórias.
- **Voto:** Cada nota dada por um jurado gera um registro detalhando a `nota_corpo`, `nota_mente`, `nota_alma`, a quem foi dada e em qual round.

### ⚠️ Regra de Nomenclatura das Funções (Roles)
As roles no banco de dados e nos `<select>` do Frontend **DEVEM SEMPRE** estar em português para bater com as queries do backend. Não use os equivalentes em inglês.
- `dancarino` 
- `jurado` 
- `dj`
- `mc`
- `producao`
- `apresentador`

---

## 3. O Fluxo do Socket.io (Comunicação em Tempo Real)
O sistema gira em torno de "salas" (rooms) baseadas no ID do Campeonato (`championship_{id}`).
As implementações no backend estão em `backend/src/sockets/battleSocket.js` e consumidas no frontend via `SocketContext`.

**Principais Eventos:**
- `join_championship`: Conecta Telão, Jurados e MC à sala do torneio.
- `telao_view_changed`: Emitido pelo Painel do Apresentador (MC) para mudar o que o Telão está mostrando (chaves, batalhas, placar, resultados).
- `round_started`: O MC dispara isso para zerar/iniciar o cronômetro do dançarino. Atualiza o Telão e "acorda" a tela dos jurados.
- `entry_advanced`: O MC avança a vez (troca o "Dançarino em Cena"). Isso muda a cor de destaque na tela dos jurados para evitar confusão de quem estão avaliando no momento.
- `vote_received`: Quando um jurado envia suas notas, chega em tempo real no Telão (para visualização dos resultados parciais).

---

## 4. O Sistema de Retângulos e Votos (Telão)
- As cores de cada lado são configuradas na criação/edição do campeonato (`cor_lado_a` e `cor_lado_b`).
- Na tela de **Resultados Finais (`battle_results`)** do Telão, um script interno varre todos os votos em tempo real.
- Em cada round, ele compara o total do Lado A contra o Lado B para cada Jurado específico.
- **A lógica visual:** Quem ganhou aquele round recebe um **Retângulo** pintado com a cor correspondente à sua chave. Em caso de empate, o retângulo fica cinza.
- Se o telão recarregar no meio de um evento, a página faz um "fetch" da API (restaurando `liveVotes` de `data.votos`) e volta a pintar os retângulos exatamente de onde parou.

---

## 5. Práticas para Continuidade
- **Scripts de Correção:** Caso uma coluna no SQLite precise ser criada e o arquivo de migração não seja executado, a lógica atual faz "ALTER TABLES" preventivos automáticos na inicialização do backend (`backend/src/app.js`). Siga esse padrão ou faça migrações formais para adicionar colunas simples.
- **Cadastro Híbrido:** O registro pode ser criado pelo organizador (que cria um pré-usuário com senha temporária) e finalizado pelo usuário final via link do QR Code (na tela `CompleteRegistration.jsx`).
- **Console.logs:** Erros da API, como "Batalhas não geradas", costumam ser falhas silenciosas de promises ou array vazios gerados por dados inconsistentes no Sequelize. Habilite `console.log` no Node para investigar.
