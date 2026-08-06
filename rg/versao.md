1. 2026-08-06 10:17 - Versão incrementada para ver 0.03. Histórico anterior movido para historico.md.
2. 2026-08-06 10:25 - ChampionshipDetails.jsx: removido </div> duplicado no fechamento da aba patrocinadores (linha 1938).
3. 2026-08-06 11:15 - Implementação do sistema de Registro de Atividades (logs) e Backup/Restauração via Excel (.xlsx) exclusivo para SuperAdmin (ActivityLog.js, activityLogger.js, AdminController.js, AdminPanel.jsx).
4. 2026-08-06 11:21 - Patrocinador Master: adicionado upload de foto e modal de edição/exclusão no AdminPanel.jsx; configurado fallback padrão "Flying Boys Crew desde 1977" no SponsorHeaderSlider.jsx quando não houver patrocinadores ativos.
5. 2026-08-06 11:24 - AdminPanel.jsx: corrigida falta de importação do ícone `Edit` que causava exceção/tela preta ao abrir a aba de patrocinadores master.
6. 2026-08-06 11:26 - ChampionshipDetails.jsx: redesenhado o card de participantes cadastrados do sistema com min-width de 290px, visual dark glassmorphism, badge de role elegante e botões compactos sem quebra vertical de texto.
7. 2026-08-06 11:33 - ChampionshipDetails.jsx: adicionado seletor interativo de função (Dançarino, Jurado, Produção, DJ, MC) nos cards de usuários do sistema e na lista de participantes cadastrados para alteração imediata pelo criador.
8. 2026-08-06 11:40 - Telao.jsx: removido o array de patrocinadores genéricos (Red Bull, Nike, Beats) do telão; o carrossel agora exibe exclusivamente os Patrocinadores Master Globais e os Patrocinadores adicionados pelo criador do campeonato.
9. 2026-08-06 11:45 - ChampionshipController.js & ChampionshipDetails.jsx: corrigido erro de runtime/permissão e parsing de número (NaN) ao salvar patrocinadores do campeonato.
