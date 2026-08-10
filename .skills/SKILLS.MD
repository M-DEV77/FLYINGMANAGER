## Como funciona

A aplicação terá uma landing page com uma explicação de seu funcionamento, em um formato de *storytelling*. Conforme a página for rolada para baixo, as explicações aparecerão de forma dinâmica. Não haverá barra de rolagem visível, proporcionando uma experiência imersiva semelhante a um vídeo.

O sistema contará com um cadastro de vários usuários. O usuário responsável por criar um campeonato poderá adicionar os dançarinos através de uma lista de perfis já cadastrados ou enviando um convite (via link de WhatsApp) para que a pessoa faça o seu próprio cadastro.

A aplicação terá um sistema de eliminatórias estruturado nas rodadas: 32 (trinta e dois avos), 16 (oitavas), 8 (quartas), 4 (semifinal) e final.

### Usuários

#### Geral
* Todo usuário terá um portfólio criado automaticamente ao se registrar no sistema.
* **Campos:** Tipo de Usuário, Nome, Sobrenome, E-mail, Senha, Grupo, Endereço, Nacionalidade, Apelido, Idade, Foto de Rosto, Fotos de Álbum e História.

#### Usuário Nível Master
* Existe apenas um usuário master. O e-mail e a senha estão localizados no arquivo `.doc/DADOS.MD`.
* Possui acesso aos logs do sistema.
* Pode deletar usuários, campeonatos e patrocinadores de todos os níveis.
* Apenas o usuário master tem permissão para criar um patrocínio master.

#### Usuário Nível Normal
* Pode criar campeonatos.
* Tem domínio e controle administrativo apenas sobre o seu próprio campeonato.
* Pode conceder direitos de administração do seu campeonato a outro usuário.
* Pode adicionar competidores através de convite; todos os usuários do sistema aparecem em uma lista de busca.
* Determina os tipos de usuários participantes do seu campeonato.
* **Tipos de perfis:**
  * **Dançarino:** Competidor, podendo participar sozinho ou em grupo.
  * **Jurado:** Responsável por avaliar os dançarinos por meio de um sistema de votação.
  * **Apresentador (MC):** O apresentador do campeonato.
  * **Diskjockey (DJ):** Responsável por tocar as músicas em cada round.
  * **Apoio (Staff):** Pessoal da organização que atua nos bastidores.

### Campeonato:
                   