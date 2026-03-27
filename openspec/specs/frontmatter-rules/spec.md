# frontmatter-rules Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Campos de frontmatter válidos
O sistema SHALL reconhecer os seguintes campos no bloco `---` dos arquivos `index.md`:

| Campo | Tipo | Níveis | Obrigatório | Descrição |
|---|---|---|---|---|
| `title` | string | Project, Deliverable, SubItem | não | Label exibida; fallback é o slug da pasta |
| `status` | enum | todos | não | `pendente`, `em-andamento`, `pendente-validacao`, `concluido` |
| `progress` | integer 0-100 | Project, Deliverable | não | Sobrescrito se houver filhos |
| `order` | integer | todos | não | Posição na listagem; padrão `0` |
| `date` | string | Project, Deliverable | não | Data de referência (formato livre) |
| `link` | string (URL) | SubItem | não | Link externo associado ao item |

#### Scenario: Campo status inválido usa fallback
- **WHEN** `index.md` tem `status: em-revisao` (valor não reconhecido)
- **THEN** o sistema usa `status: pendente` como fallback

#### Scenario: Campo order ausente assume zero
- **WHEN** um `index.md` não tem campo `order`
- **THEN** o elemento tem `order` efetivo de `0`

### Requirement: Derivação automática de progress a partir de status
O sistema SHALL converter `status` em `progress` numérico quando `progress` não é explicitado:

| status | progress derivado |
|---|---|
| `concluido` | 100 |
| `pendente-validacao` | 80 |
| `em-andamento` | 50 |
| `pendente` | 0 |

#### Scenario: Progress derivado de status quando campo omitido
- **WHEN** `index.md` tem `status: pendente-validacao` e sem campo `progress`
- **THEN** o progress efetivo é `80`

#### Scenario: Progress explícito sobrescreve derivação por status (apenas sem filhos)
- **WHEN** `index.md` tem `status: pendente` e `progress: 35` e o nó não tem filhos
- **THEN** o progress efetivo é `35`

### Requirement: Derivação automática de status e progress de um nó com filhos
Quando um Deliverable ou Project tem filhos (items ou deliverables), o sistema SHALL recalcular `status` e `progress` ignorando o frontmatter do pai:

- `progress` = média arredondada do `progress` de todos os filhos
- `status`:
  - `concluido` se **todos** os filhos têm status `concluido`
  - `em-andamento` se **qualquer** filho tem status `em-andamento`, `concluido` ou `pendente-validacao`
  - `pendente` caso contrário

#### Scenario: Deliverable com mix de status deriva em-andamento
- **WHEN** um Deliverable tem items com status `pendente` e `concluido`
- **THEN** o status do Deliverable é `em-andamento`

#### Scenario: Todos pendentes derivam pendente
- **WHEN** todos os SubItems de um Deliverable têm status `pendente`
- **THEN** o status do Deliverable é `pendente`

