# viewer-navigation Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Modelo de navegação de 3 páginas
O viewer SHALL implementar navegação SPA (Single Page Application) sem roteamento de URL, baseada em estado interno. As três páginas são:

| Página | Estado | O que exibe |
|---|---|---|
| `projects` | `{ page: "projects" }` | Lista de todos os Projects disponíveis |
| `project` | `{ page: "project", slug: string }` | Dashboard de um Project específico com seus Deliverables |
| `deliverable` | `{ page: "deliverable", projectSlug: string, deliverableId: string }` | Detalhe de um Deliverable com seus SubItems |

#### Scenario: Viewer inicia na página de projetos
- **WHEN** o viewer é carregado pela primeira vez
- **THEN** a página exibida é `projects` (lista de todos os projetos)

#### Scenario: Navegar para um projeto abre seu dashboard
- **WHEN** o usuário seleciona um projeto na página `projects`
- **THEN** o estado muda para `{ page: "project", slug: "<slug>" }` e o Dashboard do projeto é exibido

#### Scenario: Navegar para um deliverable abre seu detalhe
- **WHEN** o usuário seleciona um Deliverable no Dashboard do projeto
- **THEN** o estado muda para `{ page: "deliverable", projectSlug, deliverableId }` e a DeliverableSection é exibida

### Requirement: Navegação de volta (back)
O viewer SHALL suportar navegação de retorno em todas as páginas internas:

- Da página `project` → voltar para `projects`
- Da página `deliverable` → voltar para `project` (do mesmo projeto)

#### Scenario: Botão voltar do deliverable retorna ao projeto correto
- **WHEN** o usuário está na página `deliverable` de `projectSlug: "proj-a"` e clica em voltar
- **THEN** o estado muda para `{ page: "project", slug: "proj-a" }`

### Requirement: Projeto não encontrado exibe mensagem de erro
O viewer SHALL exibir uma mensagem de erro quando o slug de projeto ou o ID de deliverable não é encontrado nos dados carregados pelo auto-discovery.

#### Scenario: Slug de projeto inválido exibe erro
- **WHEN** o estado é `{ page: "project", slug: "nao-existe" }` e nenhum projeto tem esse slug
- **THEN** o viewer exibe "Projeto nao encontrado" em vermelho (`#EF4444`)

#### Scenario: ID de deliverable inválido exibe erro
- **WHEN** o estado referencia um `deliverableId` que não existe no projeto
- **THEN** o viewer exibe "Entregavel nao encontrado" em vermelho (`#EF4444`)

