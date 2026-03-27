// ── Auto-discovery engine ──
// Escaneia docs/ em build/dev time via import.meta.glob
// e monta a arvore de projetos > entregaveis > itens automaticamente.

export type Status = "concluido" | "em-andamento" | "pendente-validacao" | "pendente";

export interface Attachment {
  name: string;
  url: string;
  type: "image" | "pdf" | "document" | "other";
}

export interface MermaidDiagram {
  name: string;
  content: string;
}

export interface SubItem {
  id: string;
  label: string;
  status: Status;
  diagramId?: string;
  summary?: string;
  attachments: Attachment[];
  link?: string;
}

export interface Deliverable {
  id: string;
  label: string;
  description: string;
  status: Status;
  progress: number;
  date?: string;
  items: SubItem[];
}

export interface Project {
  id: string;
  slug: string;
  label: string;
  description: string;
  status: Status;
  progress: number;
  date?: string;
  deliverables: Deliverable[];
}

// ── Frontmatter parser (zero deps) ──

function parseFrontmatter(content: string): { data: Record<string, any>; body: string } {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: content.trim() };

  const data: Record<string, any> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val: any = line.slice(idx + 1).trim();
    if (val === "true") val = true;
    else if (val === "false") val = false;
    else if (/^\d+$/.test(val)) val = parseInt(val);
    data[key] = val;
  }
  return { data, body: match[2].trim() };
}

// ── Helpers ──

export const STATUS_PROGRESS: Record<Status, number> = {
  concluido: 100,
  "pendente-validacao": 80,
  "em-andamento": 50,
  pendente: 0,
};

function attachmentType(name: string): Attachment["type"] {
  if (/\.(png|jpg|jpeg|gif|svg|webp)$/i.test(name)) return "image";
  if (/\.pdf$/i.test(name)) return "pdf";
  if (/\.(doc|docx|xls|xlsx|ppt|pptx|csv|txt)$/i.test(name)) return "document";
  return "other";
}

function isValidStatus(s: any): s is Status {
  return ["concluido", "em-andamento", "pendente-validacao", "pendente"].includes(s);
}

// ── Glob imports (resolved at build time by Vite) ──
// Level 1: projects   → docs/<project>/index.md
// Level 2: cards      → docs/<project>/<card>/index.md
// Level 3: items      → docs/<project>/<card>/<item>/index.md

const projectMds = import.meta.glob("/docs/*/index.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const cardMds = import.meta.glob("/docs/*/*/index.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const itemMds = import.meta.glob("/docs/*/*/*/index.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const mediaFiles = import.meta.glob(
  "/docs/**/*.{png,jpg,jpeg,gif,svg,webp,pdf,doc,docx,xls,xlsx,ppt,pptx,csv,txt}",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;

const mermaidFiles = import.meta.glob("/docs/**/*.mmd", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

// ── Build projects tree ──

interface CardDraft extends Deliverable {
  _order: number;
  _slug: string;
}

function build(): { projects: Project[]; mermaidDiagrams: Record<string, MermaidDiagram[]> } {
  const projectMap = new Map<string, { data: Record<string, any>; body: string; order: number }>();
  const cardMap = new Map<string, Map<string, CardDraft>>();
  const mermaidDiagrams: Record<string, MermaidDiagram[]> = {};
  const itemOrders: { projSlug: string; cardSlug: string; itemSlug: string; order: number }[] = [];

  // 1. Projects (docs/<project>/index.md)
  for (const [path, raw] of Object.entries(projectMds)) {
    const projSlug = path.split("/")[2];
    const { data, body } = parseFrontmatter(raw);
    projectMap.set(projSlug, { data, body, order: typeof data.order === "number" ? data.order : 0 });
    cardMap.set(projSlug, new Map());
  }

  // 2. Cards (docs/<project>/<card>/index.md)
  for (const [path, raw] of Object.entries(cardMds)) {
    const parts = path.split("/");
    const projSlug = parts[2];
    const cardSlug = parts[3];
    const { data, body } = parseFrontmatter(raw);
    const status: Status = isValidStatus(data.status) ? data.status : "pendente";

    // Ensure project exists
    if (!cardMap.has(projSlug)) {
      projectMap.set(projSlug, { data: {}, body: "", order: 0 });
      cardMap.set(projSlug, new Map());
    }

    cardMap.get(projSlug)!.set(cardSlug, {
      id: cardSlug,
      _slug: cardSlug,
      label: typeof data.title === "string" ? data.title : cardSlug,
      description: body,
      status,
      progress: typeof data.progress === "number" ? data.progress : STATUS_PROGRESS[status],
      date: data.date != null ? String(data.date) : undefined,
      items: [],
      _order: typeof data.order === "number" ? data.order : 0,
    });
  }

  // 3. Sub-items (docs/<project>/<card>/<item>/index.md)
  for (const [path, raw] of Object.entries(itemMds)) {
    const parts = path.split("/");
    const projSlug = parts[2];
    const cardSlug = parts[3];
    const itemSlug = parts[4];
    const { data, body } = parseFrontmatter(raw);
    const status: Status = isValidStatus(data.status) ? data.status : "pendente";
    const prefix = `/docs/${projSlug}/${cardSlug}/${itemSlug}/`;

    // Mermaid diagrams
    const diagKey = `${projSlug}/${cardSlug}/${itemSlug}`;
    const mmdPaths = Object.keys(mermaidFiles).filter((p) => p.startsWith(prefix));
    if (mmdPaths.length > 0) {
      mermaidDiagrams[diagKey] = mmdPaths.map((p) => ({
        name: p.split("/").pop()!.replace(/\.mmd$/, ""),
        content: mermaidFiles[p],
      }));
    }

    // Attachments
    const attachments: Attachment[] = [];
    for (const [aPath, aUrl] of Object.entries(mediaFiles)) {
      if (aPath.startsWith(prefix)) {
        const name = aPath.split("/").pop()!;
        attachments.push({ name, url: aUrl, type: attachmentType(name) });
      }
    }

    // Ensure parent card exists
    if (!cardMap.has(projSlug)) {
      projectMap.set(projSlug, { data: {}, body: "", order: 0 });
      cardMap.set(projSlug, new Map());
    }
    if (!cardMap.get(projSlug)!.has(cardSlug)) {
      cardMap.get(projSlug)!.set(cardSlug, {
        id: cardSlug,
        _slug: cardSlug,
        label: cardSlug,
        description: "",
        status: "pendente",
        progress: 0,
        items: [],
        _order: 0,
      });
    }

    const order = typeof data.order === "number" ? data.order : 0;
    itemOrders.push({ projSlug, cardSlug, itemSlug, order });

    cardMap.get(projSlug)!.get(cardSlug)!.items.push({
      id: itemSlug,
      label: typeof data.title === "string" ? data.title : itemSlug,
      status,
      diagramId: mmdPaths.length > 0 ? diagKey : undefined,
      summary: body || undefined,
      attachments,
      link: typeof data.link === "string" ? data.link : undefined,
    });
  }

  // 4. Sort items within cards
  for (const [projSlug, cards] of cardMap.entries()) {
    for (const card of cards.values()) {
      card.items.sort((a, b) => {
        const oa = itemOrders.find((o) => o.projSlug === projSlug && o.cardSlug === card._slug && o.itemSlug === a.id);
        const ob = itemOrders.find((o) => o.projSlug === projSlug && o.cardSlug === card._slug && o.itemSlug === b.id);
        return (oa?.order ?? 0) - (ob?.order ?? 0) || a.id.localeCompare(b.id);
      });
    }
  }

  // 5. Build projects with sorted cards and numeric IDs
  const sortedProjects = Array.from(projectMap.entries()).sort(
    (a, b) => a[1].order - b[1].order || a[0].localeCompare(b[0]),
  );

  const projects: Project[] = sortedProjects.map(([projSlug, proj], pi) => {
    const projNum = String(pi + 1);
    const cards = cardMap.get(projSlug) ?? new Map<string, CardDraft>();

    const sortedCards = Array.from(cards.values()).sort(
      (a, b) => a._order - b._order || a._slug.localeCompare(b._slug),
    );

    const deliverables: Deliverable[] = sortedCards.map((card, ci) => {
      const cardNum = `${projNum}.${ci + 1}`;

      // Auto-calculate progress & status from items
      let progress = card.progress;
      let status = card.status;

      if (card.items.length > 0) {
        progress = Math.round(
          card.items.reduce((sum, it) => sum + STATUS_PROGRESS[it.status], 0) / card.items.length,
        );
        const allDone = card.items.every((i) => i.status === "concluido");
        const anyActive = card.items.some(
          (i) => i.status === "em-andamento" || i.status === "concluido" || i.status === "pendente-validacao",
        );
        if (allDone) status = "concluido";
        else if (anyActive) status = "em-andamento";
        else status = "pendente";
      }

      const items = card.items.map((item, ii) => ({
        ...item,
        id: `${cardNum}.${ii + 1}`,
      }));

      return { id: cardNum, label: card.label, description: card.description, status, progress, date: card.date, items };
    });

    // Auto-calculate project progress & status from deliverables
    let projectProgress = 0;
    let projectStatus: Status = isValidStatus(proj.data.status) ? proj.data.status : "pendente";

    if (deliverables.length > 0) {
      projectProgress = Math.round(
        deliverables.reduce((sum, d) => sum + d.progress, 0) / deliverables.length,
      );
      const allDone = deliverables.every((d) => d.status === "concluido");
      const anyActive = deliverables.some(
        (d) => d.status === "em-andamento" || d.status === "concluido" || d.status === "pendente-validacao",
      );
      if (allDone) projectStatus = "concluido";
      else if (anyActive) projectStatus = "em-andamento";
      else projectStatus = "pendente";
    }

    return {
      id: projNum,
      slug: projSlug,
      label: typeof proj.data.title === "string" ? proj.data.title : projSlug,
      description: proj.body,
      status: projectStatus,
      progress: projectProgress,
      date: proj.data.date != null ? String(proj.data.date) : undefined,
      deliverables,
    };
  });

  return { projects, mermaidDiagrams };
}

const result = build();

export const projects = result.projects;
export const mermaidDiagrams = result.mermaidDiagrams;

// ── Progress helpers ──

export function getProjectProgress(p: Project): number {
  if (p.deliverables.length === 0) return p.progress;
  const sum = p.deliverables.reduce((acc, d) => acc + d.progress, 0);
  return Math.round(sum / p.deliverables.length);
}

export function getDeliverableProgress(d: Deliverable): number {
  if (d.items.length === 0) return d.progress;
  const sum = d.items.reduce((acc, item) => acc + STATUS_PROGRESS[item.status], 0);
  return Math.round(sum / d.items.length);
}
