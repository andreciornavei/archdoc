## Context

O projeto é um **viewer arquitetural** construído em React + Vite. Seu propósito é organizar e renderizar documentação de decisões de negócio e arquitetura, estruturada como uma hierarquia de dois níveis:

- **Card** = um projeto ou domínio (ex: `mapeamento-sistemas`, `validacao-especialistas`)
- **Item** = um entregável dentro do projeto (ex: `contexto-atual`, `proposta-futura`)

O diferencial do sistema é o **auto-discovery via `import.meta.glob`**: não há registro manual de documentos — basta criar pastas e arquivos seguindo as convenções, e o viewer os exibe automaticamente.

O estado atual do código-fonte está em `src/discovery.ts` (motor), `src/App.tsx` (viewer principal) e `docs/` (conteúdo).

## Goals / Non-Goals

**Goals:**
- Especificar formalmente as 6 capacidades identificadas na proposal (auto-discovery, card-model, item-model, frontmatter-rules, diagram-viewer, attachment-listing)
- Criar specs suficientemente detalhadas para que um colaborador novo entenda os contratos do sistema sem precisar ler o código
- Servir como referência estável para futuras mudanças no projeto

**Non-Goals:**
- Não alterar nenhum código-fonte
- Não adicionar novas funcionalidades ao viewer
- Não cobrir convenções de conteúdo (o que escrever nos docs) — apenas estrutura e comportamento do sistema

## Decisions

### D1: Specs como documentação de comportamento observável, não de implementação
As specs descrevem **o que o sistema faz** (inputs, outputs, regras de derivação), não como o código está escrito. Isso garante que as specs continuem válidas mesmo se o código for refatorado.

*Alternativa considerada*: specs que referenciam nomes de funções/arquivos específicos — descartada porque acopla a doc ao código e exige manutenção constante.

### D2: Uma spec por capacidade, em `openspec/specs/<nome>/spec.md`
Cada capacidade da proposal vira um arquivo `spec.md` independente. Isso permite evolução e versionamento granular.

*Alternativa considerada*: um único arquivo `spec.md` com todas as capacidades — descartada porque dificulta referência pontual e mistura contextos.

### D3: Specs escritas em perspectiva de "contrato" (dado X → resultado Y)
O formato preferido é tabelas de regras e listas de invariantes, não prosa dissertativa. Facilita verificação e uso por ferramentas de AI.

## Risks / Trade-offs

- **Risco: specs ficarem desatualizadas** → Mitigação: cada change futuro que altere comportamento deve incluir a capability correspondente em "Modified Capabilities" da proposal, forçando atualização da spec
- **Risco: ambiguidade no escopo de "auto-discovery"** → Mitigação: a spec de `auto-discovery` define explicitamente quais padrões de glob são observados e qual é o comportamento esperado para cada tipo de arquivo encontrado
- **Trade-off: nível de detalhe vs. manutenibilidade** → Specs detalhadas demais tornam-se obsoletas rapidamente; preferir especificar regras e invariantes, não fluxos de código linha a linha
