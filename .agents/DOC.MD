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

### Sistema de Design / Paleta de Cores
Todas as cores da interface são definidas como variáveis CSS em `index.css` (`:root`), eliminando a duplicação de tons hexadecimais que existia espalhada pelas views:
- `--color-primary` (+ `-hover` / `-dark`): âmbar/dourado da marca — botões, destaques, badges.
- `--color-success`, `--color-danger` (+ `-light` / `-dark`), `--color-info` (+ `-light`): estados semânticos (sucesso, erro, informação).
- `--color-accent-purple` (+ `-dark`): destaque secundário (ex.: solicitação de criador, badges de papel).
- `--color-gold` / `--color-silver` / `--color-bronze`: cores de pódio/ranking.
- O `AdminPanel.jsx`, quando embutido (`isEmbedded`) dentro do Portfólio, não renderiza mais seu próprio toggle de menu mobile — a troca de abas ocorre pelo dropdown "Configuração" do Header, evitando duplicidade visual.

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

    Portfolio -->|Dançarino / Juiz / DJ / MC / Produção| HeroDancer[Hero Premium: fotos, stats, bio]
    Portfolio -->|Criador / Super Admin| HeroCreator[Hero Premium: fotos, stats, atalhos Eventos/Ligas]
    Portfolio -->|Tab: Administração, apenas Super Admin| Admin[AdminPanel.jsx embedded]
    Admin -->|Tabs via portal| HeaderConfig[Header: dropdown Configuração]
    Events --> CreateEvent[Criar Campeonato]

    Root[index.css :root] -.->|design tokens| Portfolio
    Root -.->|design tokens| Admin
    Root -.->|design tokens| MainContent
```

## Arquivamento

- Versão Atual da Aplicação: **v0.09**
- Última Consolidação: 20/08/2026. Os logs de tarefas foram movidos para o `ARQUIVO.MD` após baterem o limite de 10 alterações (ciclo incluiu: correção de bugs críticos em métodos de classe Express, adição de persistência da galeria de fotos, múltiplos ajustes de responsividade em mobile e colapso do Header, correção do portal do painel de administração em telas pequenas, reversão de cores em inputs corrompidos, remoção de arquivos obsoletos e ajustes finais de ocultação de imagens no login para mobile).
