# item-model Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Estrutura de SubItem
Um **SubItem** representa o nível mais granular da hierarquia (pasta `docs/<proj>/<card>/<item>/`). O sistema SHALL derivar os seguintes campos de `docs/<proj>/<card>/<item>/index.md`:

| Campo | Fonte | Regra |
|---|---|---|
| `id` | posição hierárquica | string `"<projIdx>.<cardIdx>.<itemIdx>"` ex: `"1.2.3"` |
| `label` | frontmatter `title` | fallback: slug da pasta |
| `status` | frontmatter `status` | valores válidos: ver `frontmatter-rules` |
| `summary` | corpo do markdown | texto livre; `undefined` se vazio |
| `diagramId` | presença de arquivos `.mmd` na pasta | chave `"<proj>/<card>/<item>"` ou `undefined` |
| `attachments` | arquivos binários na pasta | lista de `Attachment` |
| `link` | frontmatter `link` | opcional, URL externa |

#### Scenario: SubItem sem diagrama tem diagramId undefined
- **WHEN** a pasta `docs/p/c/item/` não contém nenhum arquivo `.mmd`
- **THEN** `diagramId` do SubItem é `undefined` e o viewer não exibe opção de diagrama

#### Scenario: SubItem com link externo expõe o campo link
- **WHEN** `docs/p/c/item/index.md` tem `link: https://exemplo.com`
- **THEN** o campo `link` do SubItem é `"https://exemplo.com"`

### Requirement: Ordenação de SubItems dentro de um Deliverable
O sistema SHALL ordenar SubItems dentro de um Deliverable pelo campo `order` do frontmatter (crescente). Em caso de empate, a ordenação SHALL ser alfabética pelo slug da pasta.

#### Scenario: Ordenação por campo order
- **WHEN** existem dois items com `order: 2` e `order: 1`
- **THEN** o item com `order: 1` aparece primeiro na lista

