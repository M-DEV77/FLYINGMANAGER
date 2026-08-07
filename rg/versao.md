1. 2026-08-07 12:55 - Versão incrementada para ver 0.05. Histórico anterior movido para historico.md.
2. 2026-08-07 12:55 - Movido o botão 'Nova Liga' na tela Dashboard.jsx da seção inferior 'Suas Ligas' para o menu de ações superior, unificando a localização dos botões de criação.
3. 2026-08-07 13:00 - Correção de responsividade nos formulários (Dashboard, AdminPanel, ChampionshipDetails, etc) forçando empilhamento vertical (1 coluna) em telas menores via atualização da classe .grid-cols-2 no index.css.
4. 2026-08-07 13:10 - Transformado o Dashboard (Painel do Criador) em Meu Painel, com inclusão de card de perfil do usuário e ocultação das funções de criação e listagem de eventos/ligas para usuários que não possuem role de 'creator' ou 'superadmin'.
5. 2026-08-07 13:30 - Remoção da barra de rolagem vertical nas abas de navegação internas do detalhamento de campeonato (ChampionshipDetails).
6. 2026-08-07 13:35 - Ajuste no menu de abas em ChampionshipDetails para que fique vertical em telas de dispositivos móveis (mobile).
7. 2026-08-07 13:45 - Movida a sessão BATALHA SELECIONADA no Painel de Controle (Presenter) para o topo, em forma de barra horizontal.
8. 2026-08-07 13:58 - Unificadas as sessões de SELECIONAR FASE e BATALHAS em um único card na barra lateral esquerda do Presenter.
9. 2026-08-07 14:04 - Alterado o layout da tela de Apresentador (Presenter.jsx) para exibir a seleção de fases e lista de batalhas como uma segunda barra horizontal em formato de carrossel.
