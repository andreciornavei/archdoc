# auto-discovery Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Glob patterns de descoberta
O sistema SHALL escanear o diretório `docs/` em build/dev time usando `import.meta.glob` do Vite com os seguintes padrões fixos:

| Padrão glob | O que descobre | Tipo resultante |
|---|---|---|
| `/docs/*/index.md` | Projetos (nível 1) | `Project` |
| `/docs/*/*/index.md` | Deliverables/Cards (nível 2) | `Deliverable` |
| `/docs/*/*/*/index.md` | Sub-Items (nível 3) | `SubItem` |
| `/docs/**/*.{png,jpg,jpeg,gif,svg,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,csv,txt}` | Arquivos binários | `Attachment` |
| `/docs/**/*.mmd` | Diagramas Mermaid | `MermaidDiagram` |

Todos os globs são executados com `eager: true` — o resultado está disponível de forma síncrona na inicialização.

#### Scenario: Novo projeto criado sem registro manual
- **WHEN** o usuário cria a pasta `docs/meu-projeto/` com um `index.md` válido
- **THEN** o projeto aparece automaticamente no viewer sem nenhuma alteração em código

#### Scenario: Pasta sem index.md é ignorada
- **WHEN** existe uma pasta `docs/rascunho/` sem `index.md`
- **THEN** a pasta não gera nenhum Project no dashboard

### Requirement: Construção da árvore hierárquica
O sistema SHALL construir a árvore `Project → Deliverable → SubItem` em memória a partir dos globs, na seguinte ordem de processamento:

1. Processar todos os `docs/*/index.md` e montar o `projectMap`
2. Processar todos os `docs/*/*/index.md` e popular `cardMap` por projeto
3. Processar todos os `docs/*/*/*/index.md` e associar SubItems aos seus Cards pais
4. Ordenar items, cards e projetos pelo campo `order` do frontmatter (crescente; empate → alfabético por slug)
5. Atribuir IDs numéricos hierárquicos: projeto=`"1"`, card=`"1.1"`, item=`"1.1.1"`

#### Scenario: Card sem projeto pai é aceito
- **WHEN** existe `docs/projeto-x/card-y/index.md` mas não existe `docs/projeto-x/index.md`
- **THEN** o sistema cria um Project vazio (sem `label`, sem `description`) como pai implícito de `projeto-x`

#### Scenario: IDs numéricos são atribuídos por posição de ordenação
- **WHEN** existem dois projetos com `order: 1` e `order: 2`
- **THEN** o primeiro recebe `id: "1"` e o segundo `id: "2"`, independente do nome da pasta

