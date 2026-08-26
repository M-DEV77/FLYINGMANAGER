# FLYINGMANAGER - Documentação de Arquitetura

O **FlyingManager** é uma aplicação React (Vite) com backend Node/Express e banco de dados SQLite. Esta documentação descreve a arquitetura do sistema após as recentes refatorações de layout, estrutura e design.

## Visão Geral de Componentes e Rotas

A aplicação utiliza uma estrutura de roteamento baseada em Hash. 
A arquitetura visual e de navegação segue um padrão SaaS coeso:
- **Sidebar Retrátil**: Menus organizados e minimizáveis.
- **Header Fixo**: Exibe o título da página atual e ações rápidas.
- **Footer**: Créditos e informações.
- Estas estruturas envolvem as views da aplicação exceto a tela de Apresentação (Telão).

### Mapeamento de Telas
- `Auth.jsx`: Tela de login e registro (layout responsivo de duas colunas, animação lateral).
- `Portfolio.jsx` (antigo Dashboard): Exibe o perfil do usuário e suas atuações. Todos os níveis de usuário (Dançarino, Juiz, DJ, MC, Produção, Criador e Super Admin) compartilham o mesmo modelo visual premium: hero em tela cheia com slider de fotos de fundo, barra de thumbnails com upload de galeria, cards de estatísticas, seção de bio e dados em grid, e lightbox para visualização ampliada. Criador/Super Admin trocam as abas de campeonatos/convites por atalhos de acesso rápido a Eventos e Ligas. Para `superadmins`, integra o **AdminPanel** na forma de abas (via `isEmbedded`).
- `Events.jsx`: Listagem e solicitação de participação em Campeonatos. Também centraliza a criação de Novos Campeonatos para criadores.
- `Leagues.jsx`: Listagem e criação de Ligas (isolado do antigo dashboard).
- `ProfileEdit.jsx`: View completa de edição de perfil com upload de foto, dados artísticos, e gerenciamento de Conquistas.

### Sistema de Design / Paleta de Cores
Todas as cores da interface são definidas como variáveis CSS em `index.css` (`:root`), eliminando a duplicação de tons hexadecimais que existia espalhada pelas views:
- `--color-primary` (+ `-hover` / `-dark`): âmbar/dourado da marca — botões, destaques, badges.
- `--color-success`, `--color-danger` (+ `-light` / `-dark`), `--color-info` (+ `-light`): estados semânticos (sucesso, erro, informação).
- `--color-accent-purple` (+ `-dark`): destaque secundário (ex.: solicitação de criador, badges de papel).
- `--color-gold` / `--color-silver` / `--color-bronze`: cores de pódio/ranking.
- O `AdminPanel.jsx`, quando embutido (`isEmbedded`) dentro do Portfólio, não renderiza mais seu próprio toggle de menu mobile — a troca de abas ocorre pelo dropdown "Configuração" do Header, evitando duplicidade visual.

### Sistema de Conquistas e Competições
A funcionalidade de Conquistas opera em 3 camadas integradas:

1. **Backend (Model + API):**
   - Model `Conquista` (Sequelize/SQLite) com campos: `id`, `usuario_id`, `nome`, `detalhe`, `foto_url`, timestamps.
   - Rotas autenticadas: `POST /api/conquistas` (addConquista), `DELETE /api/conquistas/:id` (deleteConquista).
   - `updateProfile` inclui `{ model: Conquista, as: 'conquistas' }` no `findByPk` para garantir que o array de conquistas seja sempre devolvido ao frontend.

2. **ProfileEdit.jsx (Gerenciamento):**
   - Slider horizontal (`scroll-snap`, scrollbar translúcida 6px) com cards 280×180px.
   - Cada card exibe foto como capa (cover), overlay escuro, nome e detalhe.
   - Botão de exclusão (vermelho, circular, posicionado no canto superior direito do card).
   - Formulário abaixo do slider para adicionar novas conquistas (nome, detalhe, foto por URL ou upload).
   - Ao clicar no card, abre o **Modal de Detalhe** (zoom).

3. **Portfolio.jsx (Exibição):**
   - Slider exibido logo abaixo do Hero Section, nas views privada e pública.
   - Mesmo visual dos cards do ProfileEdit, sem botão de exclusão.
   - Clique no card abre o **Modal de Detalhe** com foto ampliada (260px), título e descrição completa.
   - Modal com backdrop blur, animação `fadeInUp`, fechamento por clique fora, botão X e botão "Fechar".

## Fluxograma de Navegação (Mermaid)

```mermaid
flowchart TD
    A[App.jsx] --> Auth[Auth.jsx]
    A --> Layout[Layout Component]

    Layout --> Sidebar[Sidebar.jsx]
    Layout --> Header[Header.jsx]
    Layout --> MainContent[Main Route Switch]
    Layout --> Footer[Footer.jsx]

    MainContent --> Portfolio[Portfolio.jsx]
    MainContent --> Events[Events.jsx]
    MainContent --> Leagues[Leagues.jsx]
    MainContent --> ProfileEdit[ProfileEdit.jsx]
    MainContent --> ChampionshipDetails[ChampionshipDetails.jsx]
    MainContent --> Presenter[Presenter.jsx]

    Sidebar -->|CustomEvent: fm:openModal| ChampionshipDetails
    Sidebar -->|Navigation| Presenter

    Portfolio -->|Dançarino / Juiz / DJ / MC / Produção| HeroDancer[Hero Premium: fotos, stats, bio]
    HeroDancer --> ConquistasSlider[Slider Conquistas: cards 280x180, foto capa, modal zoom]
    Portfolio -->|Criador / Super Admin| HeroCreator[Hero Premium: fotos, stats, atalhos Eventos/Ligas]
    Portfolio -->|Tab: Administração, apenas Super Admin| Admin[AdminPanel.jsx embedded]
    Admin -->|Tabs via portal| HeaderConfig[Header: dropdown Configuração]

    ProfileEdit --> ConquistasGerencia[Gerenciar Conquistas: adicionar, deletar, slider + modal]
    ConquistasGerencia --> API[POST/DELETE /api/conquistas]

    Events --> CreateEvent[Criar Campeonato]

    Root[index.css :root] -.->|design tokens| Portfolio
    Root -.->|design tokens| Admin
    Root -.->|design tokens| MainContent
```

## Arquivamento

- Versão Atual da Aplicação: **v0.12**
- Última Consolidação: 26/08/2026. Os logs [01-10] foram movidos para o `ARQUIVO.MD` após atingirem o limite de 10 alterações. Este ciclo incluiu a migração das ações do campeonato para a Sidebar (via CustomEvent), modernização e compactação visual das abas em `ChampionshipDetails.jsx` utilizando lucide-react, e limpeza da interface da Central de Controle Unificado (`Presenter.jsx`).
