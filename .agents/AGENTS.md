# 📋 Regras Obrigatórias — FlyingManager

> Estas regras devem ser seguidas **SEMPRE** em qualquer alteração feita neste projeto, sem exceção.
> O arquivo de regras do projeto está em `rg/regras.md`.

---

## Regra 1 — Leitura obrigatória antes de qualquer tarefa

Antes de executar qualquer tarefa, leia o arquivo `rg/regras.md` para verificar se há regras aplicáveis.

---

## Regra 2 — Atualizar `versao.md` a cada alteração

Sempre que qualquer arquivo do projeto for modificado, adicione uma nova linha numerada e datada no arquivo `rg/versao.md` descrevendo o que foi alterado.

**Formato:**
```
N. AAAA-MM-DD HH:mm - Descrição clara da alteração feita e arquivo(s) modificado(s).
```

---

## Regra 3 — Indicador de versão flutuante

O componente `frontend/src/components/VersionBadge.jsx` deve:
- Estar **fixo no canto inferior direito** da aplicação (`position: fixed`, `bottom: 10px`, `right: 10px`)
- Exibir a versão atual no formato `ver X.XX`
- Exibir o link: `<a href="https://marceloolimpio.com.br">BoxHoney - Marcelo Olímpio</a> [ano atual] — Todos os direitos reservados.`
- Ser atualizado sempre que o número de versão mudar

---

## Regra 4 — Incrementar versão a cada 10 linhas em `versao.md`

Quando o arquivo `rg/versao.md` atingir **10 linhas**:
1. Mover as 10 linhas para `rg/historico.md` (separado por data)
2. Incrementar o número de versão (ex: `ver 0.02` → `ver 0.03`)
3. Atualizar o número de versão em `VersionBadge.jsx`
4. Atualizar `rg/Doc.md` com o novo número de versão
5. Criar um commit Git com descrição das alterações e arquivos modificados

---

## Regra 5 — Manter `rg/codigo.md` atualizado

O arquivo `rg/codigo.md` deve sempre refletir a estrutura técnica atual da aplicação:
- Como o banco de dados está estruturado
- Como o backend está estruturado
- Como o frontend está estruturado
- Como a aplicação funciona como um todo

Atualize este arquivo sempre que houver mudanças arquiteturais significativas.

---

## Regra 6 — Idioma

Responda sempre em **português do Brasil**.
