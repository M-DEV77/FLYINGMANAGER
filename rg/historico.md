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
