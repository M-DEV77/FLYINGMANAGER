# FLYINGMANAGER - Documentação de Arquitetura

O **FlyingManager** é uma aplicação React (Vite) com backend Node/Express e banco de dados SQLite. Esta documentação descreve a arquitetura do sistema após as recentes refatorações de layout e estrutura.

## Visão Geral de Componentes e Rotas

A aplicação utiliza uma estrutura de roteamento baseada em Hash. 
Recentemente, a arquitetura visual e de navegação foi reestruturada para seguir um padrão SaaS mais coeso:
- **Sidebar Retrátil**: Menus organizados e minimizáveis.
- **Header Fixo**: Exibe o título da página atual e ações rápidas.
- **Footer**: Créditos e informações.
- Estas estruturas envolvem as views da aplicação exceto a tela de Apresentação (Telão).

### Mapeamento de Telas
- `Auth.jsx`: Tela de login e registro (layout responsivo de duas colunas, animação lateral).
- `Portfolio.jsx` (antigo Dashboard): Exibe o perfil do usuário e suas atuações. Para `superadmins`, integra o **AdminPanel** na forma de abas.
- `Events.jsx`: Listagem e solicitação de participação em Campeonatos. Também centraliza a criação de Novos Campeonatos para criadores.
- `Leagues.jsx`: Listagem e criação de Ligas (isolado do antigo dashboard).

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
    
    Portfolio -->|Tabs: Meu Perfil / Administração| Admin[AdminPanel.jsx embedded]
    Events --> CreateEvent[Criar Campeonato]
```

## Arquivamento

- Versão Atual da Aplicação: **v0.07**
- Última Consolidação: 19/08/2026. Os logs de tarefas foram movidos para o `ARQUIVO.MD` após baterem o limite de 10 alterações.
