## Why

Este projeto carece de uma especificação formal que descreva suas capacidades centrais, permitindo que contribuidores, ferramentas de AI e novos membros compreendam rapidamente o que o sistema faz, como está organizado e quais são os contratos entre suas partes. Sem essa visão geral, cada nova alteração parte do zero sem referência arquitetural.

## What Changes

- Criação de specs documentando as capacidades existentes do sistema (não altera código)
- Formalização do modelo de dados: Cards, Items, Diagramas e Anexos
- Especificação do motor de auto-discovery (como o Vite/import.meta.glob escaneia `docs/`)
- Especificação do frontmatter e suas regras de derivação automática (status → progress, média de items → card)
- Especificação do viewer React: roteamento, renderização de diagramas TSX e listagem de anexos
- Especificação das convenções de estrutura de pastas e nomenclatura

## Capabilities

### New Capabilities

- `auto-discovery`: Motor que escaneia `docs/` via `import.meta.glob` e registra Cards, Items, Diagramas e Anexos automaticamente
- `card-model`: Modelo de um Card (projeto) — pasta com `index.md`, frontmatter obrigatório, progresso derivado dos items filhos
- `item-model`: Modelo de um Item (entregável) — sub-pasta de um Card com `index.md`, suporte a diagramas `.tsx` e anexos binários
- `frontmatter-rules`: Regras de frontmatter: campos obrigatórios, opcionais, derivação automática de `progress` e `status`
- `diagram-viewer`: Capacidade de renderizar componentes React (`.tsx`) exportados como `default` dentro do viewer
- `attachment-listing`: Descoberta e listagem automática de arquivos binários (`.png`, `.jpg`, `.pdf`, etc.) como anexos de um Item

### Modified Capabilities

## Impact

- Nenhum código é alterado — este change é puramente documental/especificacional
- Os arquivos gerados ficam em `openspec/specs/` e servem como referência para futuras mudanças no projeto
- Futuros changes que alterem o auto-discovery, o modelo de frontmatter ou o viewer devem referenciar e eventualmente atualizar estas specs
