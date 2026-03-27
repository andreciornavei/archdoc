# card-model Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Estrutura de Project
Um **Project** representa o nível mais alto da hierarquia (pasta `docs/<slug>/`). O sistema SHALL derivar os seguintes campos de `docs/<slug>/index.md`:

| Campo | Fonte | Regra |
|---|---|---|
| `id` | posição na lista ordenada | string numérica `"1"`, `"2"`, ... |
| `slug` | nome da pasta | usado como chave interna |
| `label` | frontmatter `title` | fallback: slug da pasta |
| `description` | corpo do markdown (após `---`) | texto livre |
| `status` | calculado dos deliverables | ver `frontmatter-rules` spec |
| `progress` | calculado dos deliverables | ver `frontmatter-rules` spec |
| `date` | frontmatter `date` | opcional, string |
| `deliverables` | sub-pastas descobertas | lista de Deliverable |

#### Scenario: Project com deliverables exibe progress calculado
- **WHEN** um projeto tem 2 deliverables com progress 50 e 100
- **THEN** o `progress` do projeto é `75` (média arredondada)

#### Scenario: Project sem deliverables usa progress do frontmatter
- **WHEN** `docs/meu-projeto/index.md` tem `progress: 30` e não tem sub-pastas
- **THEN** o `progress` do projeto é `30`

### Requirement: Estrutura de Deliverable
Um **Deliverable** representa o nível intermediário (pasta `docs/<proj>/<card>/`). O sistema SHALL derivar os seguintes campos de `docs/<proj>/<card>/index.md`:

| Campo | Fonte | Regra |
|---|---|---|
| `id` | posição hierárquica | string `"<projIdx>.<cardIdx>"` ex: `"1.2"` |
| `label` | frontmatter `title` | fallback: slug da pasta |
| `description` | corpo do markdown | texto livre |
| `status` | calculado dos items ou frontmatter | ver `frontmatter-rules` spec |
| `progress` | calculado dos items ou frontmatter | ver `frontmatter-rules` spec |
| `date` | frontmatter `date` | opcional |
| `items` | sub-pastas descobertas | lista de SubItem |

#### Scenario: Deliverable com items tem status derivado
- **WHEN** todos os SubItems de um Deliverable têm status `concluido`
- **THEN** o status do Deliverable é `concluido` e progress é `100`

#### Scenario: Deliverable sem items usa status do frontmatter
- **WHEN** `docs/proj/card/index.md` tem `status: em-andamento` e sem sub-pastas
- **THEN** o status do Deliverable é `em-andamento`

