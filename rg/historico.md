# 📜 Histórico de Versões

---

## 📅 2026-08-06 — Versão 0.02 → 0.03

1. 2026-08-06 09:55 - Reorganização dos botões na tela ChampionshipDetails: botões compactados em linha única com padding e fonte reduzidos, ícones menores (size 14).
2. 2026-08-06 09:55 - Remoção do botão "Gerência & Testes" da tela ChampionshipDetails.jsx.
3. 2026-08-06 09:55 - Remoção do modal completo de Gerência & Testes (Test/Manager Modal) de ChampionshipDetails.jsx.
4. 2026-08-06 10:02 - Renomeação do botão "MC/DJ" para "Controle" em ChampionshipDetails.jsx.
5. 2026-08-06 10:05 - Correção do VersionBadge.jsx: movido do canto inferior esquerdo para o canto inferior direito conforme regras.md (Regra 4).
6. 2026-08-06 10:05 - Atualização do VersionBadge.jsx: adicionado link para https://marceloolimpio.com.br e texto completo de crédito conforme regras.md (Regra 3).
7. 2026-08-06 10:05 - Preenchimento do arquivo codigo.md com a estrutura técnica completa da aplicação (banco, backend, frontend, roteamento, deploy) conforme regras.md (Regra 6).
8. 2026-08-06 10:11 - VersionBadge.jsx: fonte reduzida para 0.58rem, padding compactado, texto abreviado para "BoxHoney © 2026" para ocupar menos espaço na tela.
9. 2026-08-06 10:17 - Criação do arquivo .agents/AGENTS.md com as regras obrigatórias do projeto para serem seguidas automaticamente pelo Antigravity.

## 📅 2026-08-06 — Versão 0.03 → 0.04

1. 2026-08-06 10:17 - Versão incrementada para ver 0.03. Histórico anterior movido para historico.md.
2. 2026-08-06 10:25 - ChampionshipDetails.jsx: removido </div> duplicado no fechamento da aba patrocinadores (linha 1938).
3. 2026-08-06 11:15 - Implementação do sistema de Registro de Atividades (logs) e Backup/Restauração via Excel (.xlsx) exclusivo para SuperAdmin (ActivityLog.js, activityLogger.js, AdminController.js, AdminPanel.jsx).
4. 2026-08-06 11:21 - Patrocinador Master: adicionado upload de foto e modal de edição/exclusão no AdminPanel.jsx; configurado fallback padrão "Flying Boys Crew desde 1977" no SponsorHeaderSlider.jsx quando não houver patrocinadores ativos.
5. 2026-08-06 11:24 - AdminPanel.jsx: corrigida falta de importação do ícone `Edit` que causava exceção/tela preta ao abrir a aba de patrocinadores master.
6. 2026-08-06 11:26 - ChampionshipDetails.jsx: redesenhado o card de participantes cadastrados do sistema com min-width de 290px, visual dark glassmorphism, badge de role elegante e botões compactos sem quebra vertical de texto.
7. 2026-08-06 11:33 - ChampionshipDetails.jsx: adicionado seletor interativo de função (Dançarino, Jurado, Produção, DJ, MC) nos cards de usuários do sistema e na lista de participantes cadastrados para alteração imediata pelo criador.
8. 2026-08-06 11:40 - Telao.jsx: removido o array de patrocinadores genéricos (Red Bull, Nike, Beats) do telão; o carrossel agora exibe exclusivamente os Patrocinadores Master Globais e os Patrocinadores adicionados pelo criador do campeonato.
9. 2026-08-06 11:45 - ChampionshipController.js & ChampionshipDetails.jsx: corrigido erro de runtime/permissão e parsing de número (NaN) ao salvar patrocinadores do campeonato.
10. 2026-08-06 11:59 - ChampionshipDetails.jsx: movido o botão "Editar" do cabeçalho superior para o menu horizontal de abas inferior ("⚙️ EDITAR CAMPEONATO").


## 📅 2026-08-07 — Versão 0.04 → 0.05

1. 2026-08-06 12:00 - Versão incrementada para ver 0.04. Histórico anterior movido para historico.md.
2. 2026-08-07 11:48 - Atualização do estilo dos botões do cabeçalho em frontend/src/views/Dashboard.jsx para padronização e responsividade em mobile.
3. 2026-08-07 11:54 - Adição de menu hamburguer na versão mobile para o Dashboard.jsx e estilos em index.css.
4. 2026-08-07 11:58 - Correção na exibição e comportamento do dropdown menu mobile no arquivo index.css, adicionando position absolute e display none !important.
5. 2026-08-07 12:09 - Replicação do menu hamburguer para telas com barra de ações superior (ChampionshipDetails.jsx, AdminPanel.jsx, Presenter.jsx), importando os ícones e definindo o estado isMobileMenuOpen.
6. 2026-08-07 12:15 - Adição das abas de navegação do AdminPanel dentro do menu hamburguer na versão mobile para otimização de espaço.
7. 2026-08-07 12:25 - Implementação de layout em accordion para a lista de usuários no modo mobile, permitindo expansão individual de detalhes.
8. 2026-08-07 12:32 - Expansão do layout em accordion mobile para as listas de Campeonatos, Ligas e Logs de Atividade.
9. 2026-08-07 12:38 - Correção no registro de atividades (logs) reposicionando o middleware activityLogger no app.js do backend.


## 📅 2026-08-07 — Versão 0.05 → 0.06

﻿1. 2026-08-07 12:55 - Versão incrementada para ver 0.05. Histórico anterior movido para historico.md.
2. 2026-08-07 12:55 - Movido o botão 'Nova Liga' na tela Dashboard.jsx da seção inferior 'Suas Ligas' para o menu de ações superior, unificando a localização dos botões de criação.
3. 2026-08-07 13:00 - Correção de responsividade nos formulários (Dashboard, AdminPanel, ChampionshipDetails, etc) forçando empilhamento vertical (1 coluna) em telas menores via atualização da classe .grid-cols-2 no index.css.
4. 2026-08-07 13:10 - Transformado o Dashboard (Painel do Criador) em Meu Painel, com inclusão de card de perfil do usuário e ocultação das funções de criação e listagem de eventos/ligas para usuários que não possuem role de 'creator' ou 'superadmin'.
5. 2026-08-07 13:30 - Remoção da barra de rolagem vertical nas abas de navegação internas do detalhamento de campeonato (ChampionshipDetails).
6. 2026-08-07 13:35 - Ajuste no menu de abas em ChampionshipDetails para que fique vertical em telas de dispositivos móveis (mobile).
7. 2026-08-07 13:45 - Movida a sessão BATALHA SELECIONADA no Painel de Controle (Presenter) para o topo, em forma de barra horizontal.
8. 2026-08-07 13:58 - Unificadas as sessões de SELECIONAR FASE e BATALHAS em um único card na barra lateral esquerda do Presenter.
9. 2026-08-07 14:04 - Alterado o layout da tela de Apresentador (Presenter.jsx) para exibir a seleção de fases e lista de batalhas como uma segunda barra horizontal em formato de carrossel.
10. 2026-08-07 14:08 - Removida barra de rolagem horizontal da lista de batalhas no Presenter, organizando os cards usando CSS Grid auto-fill.
