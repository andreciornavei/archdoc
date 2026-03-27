# attachment-listing Specification

## Purpose
TBD - created by archiving change visao-geral-projeto. Update Purpose after archive.
## Requirements
### Requirement: Descoberta de anexos binários
O sistema SHALL descobrir automaticamente arquivos binários dentro de pastas de SubItems e classificá-los por tipo. O glob pattern observado é:

```
/docs/**/*.{png,jpg,jpeg,gif,svg,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,csv,txt}
```

Cada arquivo descoberto gera um objeto `Attachment` com:
- `name`: nome do arquivo (com extensão)
- `url`: URL resolvida pelo Vite (usável em `<img src>` ou `<a href>`)
- `type`: classificação derivada da extensão

#### Scenario: Imagem em pasta de item é listada como anexo
- **WHEN** `docs/p/c/item/diagrama.png` existe
- **THEN** um Attachment com `name: "diagrama.png"`, `type: "image"` é incluído nos anexos do SubItem

#### Scenario: Arquivo em pasta de card não é anexo de item
- **WHEN** `docs/p/c/imagem.png` existe (nível 2, sem item pai)
- **THEN** o arquivo não aparece como anexo de nenhum SubItem

### Requirement: Classificação de tipo de anexo
O sistema SHALL derivar o campo `type` do `Attachment` a partir da extensão do arquivo:

| Extensões | type |
|---|---|
| `.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.webp` | `"image"` |
| `.pdf` | `"pdf"` |
| `.doc`, `.docx`, `.xls`, `.xlsx`, `.ppt`, `.pptx`, `.csv`, `.txt` | `"document"` |
| qualquer outra | `"other"` |

#### Scenario: PDF classificado corretamente
- **WHEN** anexo tem extensão `.pdf`
- **THEN** `type` é `"pdf"`

#### Scenario: Extensão desconhecida usa fallback other
- **WHEN** anexo tem extensão `.zip`
- **THEN** `type` é `"other"`

