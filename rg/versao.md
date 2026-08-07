1. 2026-08-07 14:08 - Versão incrementada para ver 0.06. Histórico anterior movido para historico.md.
2. 2026-08-07 14:12 - Ajuste de responsividade no Presenter.jsx, empilhando verticalmente os botões de controle de fase (Gerar Batalhas, Avançar Vencedores, etc) em dispositivos móveis.
3. 2026-08-07 14:19 - Atualizado o perfil do usuário no Dashboard para mostrar todos os seus dados cadastrais através de um grid contendo Nome, Email, Telefone, Endereço, Idade, Altura, Peso, Crew e Nacionalidade, e o plano de assinatura em formato de badge.
4. 2026-08-07 14:25 - Correção de erro SQL (SQLITE_ERROR: no such column) no AuthController ao listar solicitações de creator, alterando o atributo consultado de 'createdAt' para 'created_at'.
5. 2026-08-07 14:34 - Aumentado o tamanho dos botões (thumbs) dos inputs range (sliders) e a espessura da barra no CSS global (index.css) para melhorar a usabilidade em dispositivos móveis, facilitando o toque.
6. 2026-08-07 14:47 - Adicionado controle customizável de tamanho, formato (redondo/quadrado) e borda do avatar dos dançarinos na tela principal (Telão). Configurações inseridas no painel do Presenter.
7. 2026-08-07 14:54 - Aumentado o ícone 'VS' no meio dos avatares (no Telão) para ter mais espaçamento (padding) e destacar mais o embate.
8. 2026-08-07 15:02 - O cronômetro do telão agora zera automaticamente ao clicar no botão 'Encerrar Batalha' no painel do Presenter.
9. 2026-08-07 15:05 - O cronômetro do telão foi reposicionado para aparecer dentro do círculo central (onde fica o ícone 'VS') durante as batalhas, desaparecendo (e voltando para 'VS') quando a batalha termina.
10. 2026-08-07 15:20 - Na tela de 'Resultado dos Jurados' do Telão, agora é exibida a soma total de pontos para cada dançarino. Além disso, adicionado um retângulo mais fino que pega toda a extensão horizontal sinalizando o Vencedor da Batalha (ou Empate).
