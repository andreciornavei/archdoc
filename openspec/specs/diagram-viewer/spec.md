# diagram-viewer Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Registro de diagramas Mermaid
O sistema SHALL descobrir arquivos `.mmd` dentro de pastas de SubItems e registrá-los como `MermaidDiagram`:

- `name`: nome do arquivo sem a extensão `.mmd`
- `content`: conteúdo textual do arquivo (sintaxe Mermaid)

Os diagramas são agrupados por chave `"<projSlug>/<cardSlug>/<itemSlug>"` e associados ao `diagramId` do SubItem correspondente.

#### Scenario: Item com arquivo .mmd tem diagramId definido
- **WHEN** `docs/p/c/item/fluxo.mmd` existe
- **THEN** o SubItem tem `diagramId: "p/c/item"` e o diagrama é acessível pelo viewer

#### Scenario: Múltiplos .mmd no mesmo item são todos registrados
- **WHEN** `docs/p/c/item/` contém `fluxo.mmd` e `contexto.mmd`
- **THEN** o diagramId referencia os dois diagramas, identificados por `name: "fluxo"` e `name: "contexto"`

#### Scenario: Item sem arquivo .mmd tem diagramId undefined
- **WHEN** a pasta `docs/p/c/item/` não contém nenhum arquivo `.mmd`
- **THEN** `diagramId` do SubItem é `undefined` e o viewer não exibe opção de diagrama

### Requirement: Renderização Mermaid no viewer
O sistema SHALL renderizar os diagramas `.mmd` usando a biblioteca `mermaid` com as seguintes configurações fixas:

- `startOnLoad: false` (renderização programática via `mermaid.render()`)
- `theme: "default"`
- `securityLevel: "loose"`
- `fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif"`

O viewer SHALL exibir múltiplos diagramas de um mesmo item via `<select>` dropdown quando houver mais de um diagrama disponível.

#### Scenario: Diagrama renderizado com sucesso exibe SVG
- **WHEN** o viewer chama `mermaid.render()` com conteúdo válido
- **THEN** o SVG resultante é inserido no container com `maxWidth: 100%` e `height: auto`

#### Scenario: Diagrama inválido exibe conteúdo raw como fallback
- **WHEN** `mermaid.render()` falha (sintaxe inválida)
- **THEN** o conteúdo do arquivo `.mmd` é exibido como `<pre>` em vermelho (`#EF4444`)

### Requirement: Fechamento do modal de diagrama
O viewer SHALL fechar o modal de diagrama quando:
- O usuário clica fora da área do diagrama
- O usuário pressiona a tecla `Escape`
- O usuário clica no botão "✕ Fechar"

#### Scenario: Tecla Escape fecha o modal
- **WHEN** o modal de diagrama está aberto e o usuário pressiona `Escape`
- **THEN** o modal é fechado e o callback `onClose` é invocado

