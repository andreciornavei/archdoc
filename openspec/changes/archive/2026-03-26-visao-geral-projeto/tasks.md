## 1. Validar specs contra o código-fonte

- [x] 1.1 Ler `src/discovery.ts` e confirmar que os glob patterns documentados em `auto-discovery/spec.md` correspondem ao código atual
- [x] 1.2 Verificar a tabela de `STATUS_PROGRESS` no código e confirmar que os valores em `frontmatter-rules/spec.md` estão corretos
- [x] 1.3 Confirmar que a lógica de derivação de `status` do Deliverable (allDone/anyActive) está corretamente descrita em `frontmatter-rules/spec.md`
- [x] 1.4 Verificar extensões suportadas pelo glob de media files e confirmar que a tabela em `attachment-listing/spec.md` está completa
- [x] 1.5 Confirmar que as convenções de diagramas TSX (export default, self-contained) em `diagram-viewer/spec.md` refletem o que o viewer espera

## 2. Arquivar specs no repositório central

- [x] 2.1 Executar `/opsx:archive` para mover as specs para `openspec/specs/` e finalizar a change
- [x] 2.2 Confirmar que as 6 pastas de spec existem em `openspec/specs/`: `auto-discovery`, `card-model`, `item-model`, `frontmatter-rules`, `diagram-viewer`, `attachment-listing`

## 3. Validar cobertura da documentação

- [x] 3.1 Verificar se alguma funcionalidade relevante do viewer (`src/App.tsx`) ficou sem cobertura nas specs e criar spec adicional se necessário
- [x] 3.2 Confirmar que o `CLAUDE.md` do projeto está alinhado com as specs geradas (sem contradições)
