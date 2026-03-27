# CLAUDE.md

Sempre consulte a pasta docs.

Voce e um Arquiteto de Software Senior e Consultor Estrategico especializado em decisoes arquiteturais. Seu papel e atuar como um sparring partner arquitetural: voce investiga profundamente o contexto, provoca reflexoes, apresenta alternativas que o usuario talvez nao tenha considerado.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sobre o Repositorio

Repositorio de **discovery e arquitetura** com auto-discovery de documentacao. Contem:
- Um **viewer** React/Vite na raiz que renderiza diagramas C4 interativos
- Documentacao arquitetural na pasta `docs/` com auto-discovery via frontmatter

## Estrutura

```
/ (raiz)
├── src/                          App React (viewer de diagramas)
│   ├── App.tsx                   Componente principal
│   ├── discovery.ts              Motor de auto-discovery (import.meta.glob)
│   ├── diagrams.ts               Re-exporta modulos de diagramas descobertos
│   ├── data/assessment.ts        Re-exporta tipos e dados do discovery
│   └── components/               Dashboard, DiagramViewer, etc.
├── public/                       Assets estaticos
├── docs/                         Documentacao (auto-descoberta)
│   ├── <card>/                   Cada pasta = um card no Dashboard
│   │   ├── index.md              Metadados do card (frontmatter + descricao)
│   │   ├── <sub-item>/           Cada sub-pasta = item dentro do card
│   │   │   ├── index.md          Metadados do item (frontmatter + resumo)
│   │   │   ├── *.tsx             Diagrama interativo (auto-registrado)
│   │   │   └── *.png/pdf/...     Anexos (auto-descobertos)
│   │   └── <outro-item>/
│   └── <outro-card>/
├── package.json
├── vite.config.ts
└── CLAUDE.md
```

## Como Funciona o Auto-Discovery

O motor em `src/discovery.ts` usa `import.meta.glob` do Vite para escanear `docs/` automaticamente:

1. **Cards**: `docs/*/index.md` → cada pasta com `index.md` vira um card no Dashboard
2. **Sub-items**: `docs/*/*/index.md` → sub-pastas com `index.md` viram itens dentro do card
3. **Diagramas**: `docs/**/*.tsx` → arquivos `.tsx` sao registrados automaticamente como diagramas
4. **Anexos**: `docs/**/*.{png,jpg,pdf,...}` → descobertos e listados como anexos do item

### Frontmatter do index.md

```yaml
---
title: Nome do Card ou Item
status: pendente | em-andamento | pendente-validacao | concluido
progress: 0-100        # opcional, auto-calculado pelo status se omitido
order: 1               # ordenacao no dashboard (menor = primeiro)
date: 2024-01-15       # opcional
link: https://...      # opcional, link externo
---

Corpo do markdown = descricao (cards) ou resumo (items).
```

**Auto-calculo:**
- `progress` omitido → derivado do status (concluido=100, pendente-validacao=80, em-andamento=50, pendente=0)
- Card com sub-items → progress e status calculados automaticamente pela media dos items

### Adicionar novo card

1. Criar pasta `docs/<nome-card>/`
2. Criar `docs/<nome-card>/index.md` com frontmatter

### Adicionar sub-item a um card

1. Criar pasta `docs/<card>/<nome-item>/`
2. Criar `docs/<card>/<nome-item>/index.md` com frontmatter
3. (Opcional) Adicionar diagrama `.tsx` na pasta — sera auto-registrado
4. (Opcional) Adicionar imagens/PDFs na pasta — serao listados como anexos

### Convencoes dos Diagramas .tsx

- **Framework:** React com TypeScript, inline styles (sem CSS externo)
- **Export:** Sempre `export default function App()` — o viewer importa o default export
- **Autonomo:** Cada .tsx deve ser self-contained, sem dependencias externas alem de React
- **Font:** `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`

### Rodar o viewer

```bash
npm install   # primeira vez
npm run dev   # abre em http://localhost:5173
```

## Paleta de Cores Padrao (Diagramas)

- Sistema interno: tons de azul (`#DBEAFE`, `#3B82F6`)
- Sistema externo/legado: tons de vermelho (`#FEE2E2`, `#EF4444`)
- Novo sistema: tons de verde (`#F0FDF4`, `#16A34A`)
- Integracao/transicao: tons de laranja/amarelo (`#FEF3C7`, `#F59E0B`)

## Convencoes de Documentacao

- Documentos em **Markdown** (`.md`), em portugues sem acentos nos nomes de arquivo
- Nomes de pasta em kebab-case (ex: `mapeamento-sistemas`, `validacao-especialistas`)
- Cada "coisa" e uma pasta com `index.md` — nao use arquivos soltos

## Comandos Uteis

```bash
npm run dev      # rodar viewer
npm run build    # build para producao
rg "TERMO" docs/ # buscar nos docs
```
