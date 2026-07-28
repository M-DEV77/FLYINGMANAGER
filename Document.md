<!-- cspell:disable -->
### Especificações Básicas do Projeto

Criação de uma aplicação com interação em tempo real e os seguintes perfis de usuários:

#### 1. Perfis de Usuários e Dados Cadastrais

*   **Criador:**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Endereço
*   **Patrocinador:**
    *   Nome/Razão Social
    *   Telefone
    *   E-mail
    *   Logo/Imagem da marca
    *   Link/Rede Social
    *   Endereço
    *   Tipo de Apoio/Ajuda (ex: Financeiro, Material, Alimentação, Som, Divulgação)
    *   Valor do Patrocínio (se for apoio financeiro)
    *   Descrição da Ajuda/Serviço Prestado (detalhamento do suporte oferecido)
*   **Equipe de Produção:**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Endereço
    *   Função/Cargo (ex: Coordenador de Palco, Segurança, Staff, Apoio)
    *   Tipo de Remuneração (ex: Diária, Cachê Fixo, Hora Trabalhada)
    *   Valor do Cachê/Custo (valor individual a ser pago)
    *   Status do Pagamento (ex: Pendente, Adiantado, Pago)
*   **Dançarinos(as):**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Apelido
    *   Nome artístico
    *   Grupo (Crew)
    *   Idade
    *   Resumo artístico
    *   Altura
    *   Peso
    *   Nacionalidade
    *   Endereço
    *   Isento de Inscrição (Sim/Não - opção de isenção de pagamento)
    *   Status do Pagamento da Inscrição (ex: Pendente, Pago, Isento)
*   **Jurados(as):**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Apelido
    *   Nome artístico
    *   Grupo (Crew)
    *   Idade
    *   Resumo artístico
    *   Nacionalidade
    *   Endereço
    *   Valor do Cachê (custo do jurado para o evento)
    *   Status do Pagamento (ex: Pendente, Adiantado, Pago)
*   **DJs (Disc Jockeys):**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Apelido
    *   Nome artístico
    *   Grupo (Crew)
    *   Idade
    *   Resumo artístico
    *   Nacionalidade
    *   Endereço
    *   Valor do Cachê (custo do DJ para o evento)
    *   Status do Pagamento (ex: Pendente, Adiantado, Pago)
*   **MCs (Mestres de Cerimônias):**
    *   Nome
    *   Telefone
    *   E-mail
    *   Senha
    *   Apelido
    *   Nome artístico
    *   Grupo (Crew)
    *   Idade
    *   Resumo artístico
    *   Nacionalidade
    *   Endereço
    *   Valor do Cachê (custo do MC para o evento)
    *   Status do Pagamento (ex: Pendente, Adiantado, Pago)

#### 2. Dados do Campeonato

*   **Informações Gerais:**
    *   Nome do Campeonato
    *   Nome do Criador
    *   Data de Realização
    *   Local de Realização
    *   Tipo de Dança
    *   Duração Total Estimada (em horas)
*   **Parâmetros de Equipe e Participantes:**
    *   Quantidade de Dançarinos(as)
    *   Quantidade de Jurados(as) (entre 3 e 5 para a fase de chaves)
    *   Quantidade de DJs
    *   Quantidade de MCs
    *   Quantidade de Equipe de Produção
*   **Configurações de Batalhas e Chaveamento:**
    *   Formato de Disputa (1x1 até 8x8 no máximo)
    *   Tamanho do Chaveamento Final (ex: 4, 8, 16 vagas)
    *   Quantidade de Vagas Diretas / Bypass (competidores que entram direto sem eliminatória)
    *   Tempo de Round (específico para fase eliminatória e fase de chaves)
    *   Quantidade de Rounds por Batalha (na fase classificatória e na fase de chaves)
    *   Tempo de Intervalo entre rounds/batalhas
*   **Configurações Financeiras e Apoio:**
    *   Preço da Taxa de Inscrição (se houver)
    *   Formato de Premiação (Prêmio fixo ou Rateio das inscrições)
    *   Regra do Rateio (porcentagem distribuída para os vencedores e organização)
    *   Lista de Patrocinadores/Apoiadores associados e seus apoios (financeiro ou material)

---

### Funcionamento Básico do Projeto

#### 1. Fluxo de Cadastro e Configuração

1.  **Cadastro do Criador:** O criador se cadastra na aplicação.
2.  **Adição de Equipe e Participantes:** O criador pré-adiciona os dançarinos, MCs, DJs e a equipe de produção.
3.  **Conclusão de Cadastro (QR Code):** Dançarinos, DJs e MCs completam seus cadastros a partir de um link gerado via QR Code.
4.  **Configuração da Competição:**
    *   Definição do tempo de cada round (nas eliminatórias e nas chaves).
    *   Definição do tempo de cada intervalo.
    *   Definição da quantidade de rounds na classificação e no chaveamento.
    *   Preço da inscrição (se houver).
    *   Definição de prêmio ou rateio da inscrição.
    *   **Calculadora Integrada:** Sistema de calculadora para auxiliar na configuração do rateio/prêmios.

#### 2. Organização das Eliminatórias e Chaves

*   **Formatos de Disputa:** Formatos de batalhas de 1x1 até 8x8 no máximo.
*   **Divisão Inteligente das Eliminatórias:**
    *   O criador determina o tamanho do chaveamento (ex: 4, 8, 16 vagas).
    *   **Vagas Diretas (Bypass):** Opção de selecionar participantes que entram direto no chaveamento, sem precisar da fase classificatória.
    *   **Fase Classificatória:** Se o número total de dançarinos for superior ao número de vagas do chaveamento, o sistema deve sugerir a melhor e mais justa alternativa para dividir a eliminatória em disputas.

#### 3. Execução das Batalhas e Sistema de Votação (Tempo Real)

*   **Votação dos Jurados:**
    *   Votos contabilizados em tempo real.
    *   **Quantidade de Jurados:** Entre 3 e 5 jurados(as) por batalha.
    *   **Interface do Jurado (Celular):**
        *   Tela de votação exclusiva acessível via celular (conectado na mesma rede local da aplicação), ativa tanto nas eliminatórias quanto no chaveamento.
        *   Ajuste de notas por meio de controles deslizantes (`input type="range"` / sliders) para cada critério.
    *   **Sistema de Notas e Critérios de Julgamento:**
        *   A nota de cada jurado por round será decimal (fracionada) de **0 a 10**.
        *   Os critérios que compõem a nota a cada round são:
            *   **Corpo (Fisicalidade):** Técnica e Variedade.
            *   **Mente (Intelecto/Criatividade):** Criatividade e Personalidade (ajustado para Mente seguindo o padrão de julgamento).
            *   **Alma (Interpretação):** Performatividade e Musicalidade.
    *   **Sincronização em Tempo Real:** Reação instantânea dos votos no telão (público) e nas telas de gerência (produção/controle).
*   **Apresentação no Telão (Transmissão/Público):**
    *   **Fase Classificatória / Eliminatória:** Modelo de lista exibindo as pontuações em tempo real e destacando os competidores de cada rodada que avançarão (os mais bem pontuados).
    *   **Fase de Chaveamento (Chaves):**
        *   Exibição visual do modelo de chaveamento (árvore de torneio).
        *   Exibição do rosto/foto de cada dançarino (ou dupla, trio, etc.) ativo na batalha do round.
        *   Cronômetro regressivo com o tempo do round em execução.
        *   Quantidade de votos de cada jurado em tempo real.
*   **Painel de Controle e Rede:**
    *   Rede local compartilhada para que os jurados votem por seus próprios celulares de forma rápida e estável.
    *   Painel de controle central para a equipe de produção gerenciar o andamento das batalhas e o cronômetro.
    *   **Controle Central (Comando Central):**
        *   Lista de execução global para controle do telão.
        *   Capacidade de pausar globalmente a execução do campeonato.
    *   **Estrutura de Eliminatórias Múltiplas:**
        *   Listas de execução independentes para cada eliminatória, permitindo gerenciar mais de uma simultaneamente conforme a urgência do campeonato.
        *   Conexão de todas as eliminatórias ao telão e ao controle central.
    *   **Controles de Apoio à Apresentação:**
        *   **Interface para MCs:** Lista de chamada para identificar facilmente o próximo dançarino a ser anunciado.
        *   **Interface para DJs:** Comando rápido para início de round (adequado para trocar de música a cada novo round).

#### 4. Gerenciamento Financeiro

*   **Painel Administrativo (Tela de Gerência):**
    *   Exibição de um resumo financeiro integrado do evento.
    *   **Contas a Receber:** Controle de entradas como taxas de inscrição de dançarinos (não isentos) e valores de patrocínios.
    *   **Contas a Pagar:** Controle de saídas como custos de produção, contratação de local, cachês contratados (equipe de produção, jurados, DJs, MCs).
    *   **Impostos e Taxas:** Cálculo automático de impostos e taxas sobre a receita e despesas do evento.

---

### Especificações Técnicas e de Desenvolvimento

*   **Arquitetura do Sistema:** Estrutura MVC (Model-View-Controller) bem definida, com separação organizada de responsabilidades.
*   **Stack de Tecnologia:**
    *   **Backend:** Node.js com Express.
    *   **Frontend:** React (SPA).
    *   **Banco de Dados:** SQLite integrado através do ORM Sequelize.
*   **Segurança:**
    *   Autenticação com criptografia de senha segura (hashing) para todos os perfis de usuários.
*   **Estilo e Design Visual (CSS):**
    *   CSS Puro (Vanilla CSS).
    *   Design inicial minimalista utilizando paleta de cores em escala de cinza (grayscale).
*   **Documentação:**
    *   Documentação detalhada e intuitiva do código e do funcionamento do sistema para facilitar manutenções futuras.
*   **Regras de Negócio e Relacionamentos (Banco de Dados):**
    *   **Criador e Campeonatos:**
        *   Um **Criador** possui e gerencia muitos **Campeonatos** (Relacionamento 1:N / Um para Muitos).
    *   **Campeonato e Entidades Vinculadas:**
        *   Um **Campeonato** está associado a muitos **Patrocinadores**, membros da **Equipe de Produção**, **Dançarinos(as)**, **DJs**, **MCs** e **Jurados(as)**.
        *   *Nota de Modelagem:* Para possibilitar a reutilização de cadastros de participantes (Dançarinos, Jurados, DJs, MCs, Equipe) e patrocinadores em múltiplos campeonatos diferentes, estes vínculos serão implementados como relacionamentos N:M (Muitos para Muitos) usando tabelas associativas intermediárias no Sequelize (ex: `CampeonatoDancarinos`, `CampeonatoJurados`, etc.).
