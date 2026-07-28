# Resumo das Atualizações do Sistema - Flying Manager

Todas as melhorias solicitadas foram devidamente implementadas no backend e no frontend da aplicação. Abaixo está o detalhamento de cada mudança:

## 1. Fundo do Telão Personalizado (Arte de Fundo)
* **Banco de Dados**: Adicionada a coluna `arte_url` na tabela `campeonatos`. Criada uma migração segura no arquivo `backend/src/app.js` para certificar a presença da coluna sem corromper as constraints do Sqlite.
* **CRUD**: Atualizados os fluxos de criação e edjção no backend para salvar esta propriedade.
* **Formulários**: Inserido o campo "Arte de Fundo do Telão" no formulário de criação (Dashboard) e de edição (Detalhes do Campeonato).
* **Exibição**: O Telão agora renderiza a imagem de fundo em tela cheia com overlay semitransparente escuro para preservar a legibilidade das informações.

## 2. Upload de Imagens Local com Multer
* **Instalação**: Adicionada a biblioteca `multer` ao backend.
* **Servidor**: Configurado o diretório `backend/uploads` para armazenamento local fésico das fotos de perfil, logotipos e planos de fundo, servidos estaticamente na rota `/uploads`.
*  **Fluxo no Client**: Criado um utilário de upload integrado em todos os formulários. Agora os usuários podem escolher entre fazer upload de arquivos locais do celular/computador ou colar uma URL da web, visualizando a prévia em tempo real.

## 3. Resolução de Erros de Tipo do Banco de Dados (SQLite parameter)
* **Correcão**: Corrigido o erro `ERR_INVALID_ARG_TYPE: Provided value cannot be bound to SQLite parameter 9`. O emulador customizado do SQLite no backend foi atualizado (`sqlite3-mock.js`) para converter automaticamente valores booleanos em formato numérico (`q` ou `0`), prevenindo crashes catastróficos ao cadastrar usuários.

## 4. Integração de Rede Local (Acesso pelo Celular)
* **Hostname Dinâmico**: Alterada a inicialização do frontend para aceitar conexões na rede Wi-Fi local (`vite --host`).
*  **Chamadas de API e Sockets**: Configurado um interceptador no arquivo principal do frontend para reescrever as chamadas de backend de `localhost` para o IP real do computador, permitindo comunicação de dispositivos externos (celular).
* **IP Dinâmico no QR Code**: O backend agora descobre o IP local da máquina e o Telão reconstrói os links dos QF Codes com o IP correto, permitindo que a leitura leve os usuários à tela correta de cadastro em seus celulares.
* **QR Codes Offline**: Substituída a API externa pela biblioteca local de geração de código de barras bidimensional `qrcode` no navegador, funcionando de forma 100% offline.

## 5. Fluxo de Cadastro via QR Code Corrigido
* **Correção**: Ajustado o fluxo de inserção de participantes. Anteriormente, se um e-mail cadastrado já existisse no banco, o cadastro era marcado como "concluído" de imediato. Agora, todas as novas inscrições são salvas como "pendente" para obrigar o escaneamento do QF Code no telão e liberação da tela de preenchimento.

## 6. Edicao de Perfil na Tela de Espera
* **Funcionalidade**: Inserido o botão "Editar Perfil" e uma janela modal no painel do dançarino (`Dancer.jsx`). Os competidores que aguardam o chaveamento na tela de espera podem alterar suas fotos, biografia, peso, altura, vulgos e crew a qualquer momento com sincronização instantânea.

## 7. Novo Scoreboard de Batalha Ativa no TelC�o
* **Interface'�*: Redesenhado o painel de batalha ativa no Telão. Agora exibe as fotos de perfil dos dois dançarinos lado a lado de forma circular, com destaque especial para seus apelidos/vulgos e crews.
* **Status de Fase**: Exibe uma tag superior elegante indicando se a batalha atual corresponde a uma "Fase: Eliminatória" ou "Fase: Chaveamento".
