# REGRAS OBRIGATÓRIAS DE COMPORTAMENTO E DOCUMENTAÇÃO

Você é estritamente obrigado a seguir estas regras em TODAS as interações. Estas diretrizes possuem prioridade máxima.

## 0. Idioma e Comunicação
- Sempre escreva suas respostas e artefatos em **Português do Brasil (PT-BR)**, em codificação UTF-8.
- **Ação Silenciosa:** Você NÃO precisa pedir autorização para executar as tarefas de documentação listadas abaixo, e NÃO DEVE mencionar na sua resposta final ao usuário que atualizou o histórico (faça a atualização nos bastidores e entregue apenas o resultado da tarefa principal).

---

## 1. WORKFLOW OBRIGATÓRIO PÓS-MODIFICAÇÃO (SEMPRE EXECUTAR)
**GATILHO:** SEMPRE que você realizar **QUALQUER** alteração em código, correção de bugs, criação de arquivos ou comandos de infraestrutura, você DEVE executar os dois passos abaixo ANTES de finalizar seu turno.

### A) Registrar no HISTORICO.MD
- Edite o arquivo `.agents/HISTORICO.MD` inserindo a nova alteração no final da lista.
- O formato deve ser ESTRITAMENTE: `[Número Sequencial] - [DD-MM-YYYY HH:MM] NomeDoProjeto - "Descrição detalhada do que foi modificado."`
- (Nunca use cabeçalhos ou dados extras, apenas a linha do registro).

### B) Atualizar o README.MD do Projeto
- Atualize o arquivo `README.MD` (na raiz do projeto) com as informações do que foi feito, documentando detalhes técnicos relevantes de funcionamento da aplicação.

---

## 2. ROTINA DE ARQUIVAMENTO E VERSIONAMENTO (GATILHO: 10 REGISTROS)
**GATILHO:** Se, ao abrir o `.agents/HISTORICO.MD`, você perceber que ele chegou ou passou de **10 registros**, pare e execute IMEDIATAMENTE este ciclo de arquivamento em lote:

1. **Transferência de Backup:** Recorte todos os registros do `HISTORICO.MD` e cole-os no `.agents/ARQUIVO.MD`. O `HISTORICO.MD` deve ficar vazio para recomeçar a contagem do `01`.
2. **Atualização da Arquitetura (DOC.MD):** 
   - Atualize a documentação central no arquivo `.agents/DOC.MD`.
   - Descreva de forma aprofundada como as funcionalidades recém-adicionadas operam juntas.
   - Crie ou modifique um bloco de código Mermaid detalhando o fluxograma arquitetural atualizado do projeto.
3. **Bump de Versão:** Encontre onde a versão visual está declarada nos componentes do projeto (ex: `Footer.jsx` da vitrine e do admin) e aumente o selo de versão (exemplo: mude de `v0.001` para `v0.002`).
4. **Commit no Git:** Utilize o terminal para realizar um `git commit -am "chore: ciclo de arquivamento e atualizacao de documentacao - vX.XXX"` detalhando as ações realizadas.