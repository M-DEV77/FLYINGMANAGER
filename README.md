# FlyingManager

Plataforma em tempo real para gerenciamento e transmissão de batalhas de dança urbana (Breakdance, Hip-Hop, Popping, Krump, etc.).

## Estrutura do Projeto

- **frontend/**: Aplicação web em React + Vite com interface responsiva e componentes para Organizadores, Jurados, DJs, MCs e Telão em tempo real.
- **backend/**: Servidor Node.js / Express com WebSockets para sincronização instantânea de notas, chaves e cronômetros.

## Funcionalidades e Telas Principais

- **Tela Inicial (`Auth.jsx`)**: Landing page interativa com informações do sistema, seções expansíveis e hero banner destacando a cultura do hip-hop / breakdance.
- **Dashboard (`Dashboard.jsx`)**: Painel de gerenciamento para organizadores, dançarinos e jurados.
- **Telão e Apresentador**: Visão para projeção em palco e acompanhamento pelo MC.

## Atualizações Recentes

- **Imagem Hero da Tela Inicial**: Substituição da imagem genérica da landing page (`Auth.jsx`) pelo banner personalizado do dançarino de breakdance (`assets/hero-breakdancer.png`), otimizando a identidade visual da aplicação.
- **Layout de Login e Cadastro Animado**: Reestruturação do formulário de autenticação (`Auth.jsx`) para um design moderno de tela dividida, com 55% de espaço dedicado aos campos e 45% para a imagem, otimizando a legibilidade. Ao alternar entre "Login" e "Cadastro", o formulário e a imagem realizam uma transição suave, trocando de lado dinamicamente. Durante o cadastro, a imagem exibida é substituída por uma variante focada na nova etapa. Um botão animado no rodapé do formulário permite alternar facilmente entre as visualizações.
- **Arquitetura de Layout Global e Header Expandido**: Introdução de uma estrutura unificada (`Layout.jsx`) para todas as páginas internas da aplicação com **Sidebar Retrátil**, **Header Fixo** e **Footer** padronizado. Além disso, o Header possui atalhos clicáveis integrados, como a identidade do usuário atuando como retorno rápido ao portfólio. As funcionalidades de administração do `AdminPanel.jsx` foram desacopladas para renderizar suas sub-abas de navegação (Solicitações, Usuários, etc.) diretamente no Header Global usando `React Portals`, proporcionando controle instantâneo de ferramentas críticas sem comprometer o espaço visual.
- **Modularização Massiva do Painel Administrativo**: Divisão do código monolítico original do `AdminPanel.jsx` em múltiplos componentes independentes isolados na pasta `views/admin/` (`ActivityLogsTab`, `BackupTab`, `ChampionshipsTab`, `LeaguesTab`, `MasterSponsorsTab`, `RequestsTab` e `UsersTab`). Essa otimização de código mitiga os problemas de renderização na árvore de nós (tela preta) e facilita consideravelmente a escalabilidade da interface de gerenciamento.
- **Página Dedicada de Edição de Perfil**: O formulário denso e complexo de "Editar Perfil", que antes era renderizado como um modal flutuante em `Portfolio.jsx`, foi totalmente extraído para uma visualização de página inteira (`ProfileEdit.jsx`), proporcionando melhor escalabilidade e conforto visual para preenchimento de dados do usuário e envio de foto.
