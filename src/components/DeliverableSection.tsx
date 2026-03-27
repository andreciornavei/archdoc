import { useState, useRef, useEffect } from "react";
import { type Deliverable, type SubItem, type Attachment, type Status, getDeliverableProgress } from "../data/assessment";
import { diagrams } from "../diagrams";
import ProgressBar from "./ProgressBar";
import DiagramModal from "./DiagramViewer";

interface DeliverableSectionProps {
  deliverable: Deliverable;
  onBack: () => void;
}

const statusIcon: Record<Status, string> = {
  "concluido": "✓",
  "em-andamento": "⏳",
  "pendente-validacao": "◎",
  "pendente": "✗",
};

const statusStyle: Record<Status, { color: string; bg: string }> = {
  "concluido": { color: "#16A34A", bg: "#F0FDF4" },
  "em-andamento": { color: "#D97706", bg: "#FEF3C7" },
  "pendente-validacao": { color: "#2563EB", bg: "#EFF6FF" },
  "pendente": { color: "#94A3B8", bg: "#F1F5F9" },
};

const typeIcon: Record<Attachment["type"], string> = {
  image: "🖼",
  pdf: "📄",
  document: "📝",
  other: "📎",
};

// ── Media Modal ──
// Renderiza imagens com <img> e PDFs com <iframe>. Outros tipos abrem em nova aba.

function MediaModal({ attachment, onClose }: { attachment: Attachment; onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0, 0, 0, 0.85)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "zoom-out",
      }}
    >
      {/* Header */}
      <div style={{ position: "absolute", top: 16, left: 24, right: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "#E2E8F0", fontSize: 14, fontWeight: 600 }}>
          {typeIcon[attachment.type]} {attachment.name}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <a
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#475569",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Abrir em nova aba
          </a>
          <button
            onClick={onClose}
            style={{
              background: "#334155",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            ✕ Fechar
          </button>
        </div>
      </div>

      {/* Content */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          marginTop: 56,
          overflow: "auto",
          maxWidth: "95vw",
          maxHeight: "85vh",
          width: attachment.type === "pdf" ? "90vw" : undefined,
          height: attachment.type === "pdf" ? "85vh" : undefined,
          cursor: "default",
          borderRadius: 8,
          background: attachment.type === "pdf" ? "#fff" : "transparent",
        }}
      >
        {attachment.type === "image" ? (
          <img
            src={attachment.url}
            alt={attachment.name}
            style={{ display: "block", maxWidth: "100%", maxHeight: "85vh", objectFit: "contain" }}
          />
        ) : attachment.type === "pdf" ? (
          <iframe
            src={attachment.url}
            title={attachment.name}
            style={{ width: "100%", height: "100%", border: "none", borderRadius: 8 }}
          />
        ) : (
          <div style={{
            padding: 40,
            textAlign: "center",
            color: "#94A3B8",
            fontSize: 14,
          }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>{typeIcon[attachment.type]}</p>
            <p>Preview nao disponivel para este tipo de arquivo.</p>
            <a
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 16,
                background: "#4F46E5",
                color: "#fff",
                padding: "10px 24px",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Baixar {attachment.name}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Attachments Button / Dropdown ──

function AttachmentActions({ attachments, onOpen }: { attachments: Attachment[]; onOpen: (a: Attachment) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (attachments.length === 0) return null;

  // 1 anexo = botao direto
  if (attachments.length === 1) {
    const a = attachments[0];
    return (
      <button
        onClick={() => onOpen(a)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          background: "#4F46E5",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          padding: "4px 12px",
          cursor: "pointer",
          fontSize: 11,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        {typeIcon[a.type]} {a.name}
      </button>
    );
  }

  // N anexos = dropdown
  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          background: "#4F46E5",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          padding: "4px 12px",
          cursor: "pointer",
          fontSize: 11,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        📎 {attachments.length} anexos ▾
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: 4,
            background: "#fff",
            border: "1px solid #E2E8F0",
            borderRadius: 8,
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            zIndex: 50,
            minWidth: 200,
            overflow: "hidden",
          }}
        >
          {attachments.map((a) => (
            <button
              key={a.name}
              onClick={() => { setOpen(false); onOpen(a); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "8px 14px",
                border: "none",
                background: "#fff",
                color: "#1E293B",
                fontWeight: 500,
                fontSize: 12,
                fontFamily: "'DM Sans', sans-serif",
                textAlign: "left",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#F8FAFC"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#fff"}
            >
              <span>{typeIcon[a.type]}</span>
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</span>
              <span style={{ fontSize: 10, color: "#94A3B8", textTransform: "uppercase" }}>
                {a.name.split(".").pop()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main ──

export default function DeliverableSection({ deliverable, onBack }: DeliverableSectionProps) {
  const [modalAttachment, setModalAttachment] = useState<Attachment | null>(null);
  const [modalDiagramKey, setModalDiagramKey] = useState<string | null>(null);

  const progress = getDeliverableProgress(deliverable);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
      <button
        onClick={onBack}
        style={{
          background: "#1D2031",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          padding: "6px 14px",
          cursor: "pointer",
          fontSize: 12,
          fontWeight: 600,
          marginBottom: 20,
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        ← Voltar ao Projeto
      </button>

      <div style={{ background: "#fff", borderRadius: 12, padding: 24, border: "1px solid #E2E8F0" }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1D2031", margin: "0 0 4px", fontFamily: "'DM Sans', sans-serif" }}>
          {deliverable.id}. {deliverable.label}
        </h2>
        <p style={{ fontSize: 13, color: "#64748B", margin: "0 0 16px", whiteSpace: "pre-line" }}>{deliverable.description}</p>
        <ProgressBar percent={progress} height={12} />

        {deliverable.items.length === 0 ? (
          <div style={{ marginTop: 20, padding: 16, background: "#F8FAFC", borderRadius: 8, fontSize: 13, color: "#64748B" }}>
            Nenhum sub-item registrado.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 20 }}>
            {deliverable.items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                onViewDiagram={setModalDiagramKey}
                onOpenAttachment={setModalAttachment}
              />
            ))}
          </div>
        )}
      </div>

      {modalAttachment && (
        <MediaModal attachment={modalAttachment} onClose={() => setModalAttachment(null)} />
      )}

      {modalDiagramKey && diagrams[modalDiagramKey] && (
        <DiagramModal diagrams={diagrams[modalDiagramKey]} onClose={() => setModalDiagramKey(null)} />
      )}
    </div>
  );
}

// ── Item Row ──

function ItemRow({ item, onViewDiagram, onOpenAttachment }: {
  item: SubItem;
  onViewDiagram: (id: string) => void;
  onOpenAttachment: (a: Attachment) => void;
}) {
  const style = statusStyle[item.status];
  const hasDiagram = item.diagramId && diagrams[item.diagramId];
  const attachments = item.attachments ?? [];

  return (
    <div
      style={{
        padding: "10px 14px",
        background: style.bg,
        borderRadius: 8,
        border: `1px solid ${style.color}20`,
      }}
    >
      {/* Main row */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: style.color, minWidth: 20 }}>
          {statusIcon[item.status]}
        </span>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B", minWidth: 40 }}>{item.id}</span>
        <span style={{ fontSize: 13, fontWeight: 500, color: "#1E293B", flex: 1 }}>{item.label}</span>
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "#6366F1",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "4px 12px",
              fontSize: 11,
              fontWeight: 600,
              whiteSpace: "nowrap",
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            Ver Link
          </a>
        )}
        {hasDiagram ? (
          <button
            onClick={() => onViewDiagram(item.diagramId!)}
            style={{
              background: "#3B82F6",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "4px 12px",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            Ver Diagrama
          </button>
        ) : null}
      </div>

      {/* Summary */}
      {item.summary && (
        <div
          style={{
            marginTop: 8,
            marginLeft: 32,
            padding: "8px 12px",
            background: item.status === "concluido" ? "#ECFDF5" : "#FEF9C3",
            borderLeft: `3px solid ${style.color}`,
            borderRadius: "0 6px 6px 0",
            fontSize: 12,
            lineHeight: 1.5,
            color: "#374151",
            whiteSpace: "pre-line",
          }}
        >
          {item.summary}
        </div>
      )}

      {/* Attachments at bottom */}
      {attachments.length > 0 && (
        <div style={{ marginTop: 8, marginLeft: 32, display: "flex", flexDirection: "column", gap: 4 }}>
          {attachments.map((a) => (
            <button
              key={a.name}
              onClick={() => onOpenAttachment(a)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#F8FAFC",
                border: "1px solid #E2E8F0",
                borderRadius: 6,
                padding: "6px 12px",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 500,
                color: "#1E293B",
                fontFamily: "'DM Sans', sans-serif",
                textAlign: "left",
                width: "fit-content",
              }}
            >
              <span>{typeIcon[a.type]}</span>
              <span>{a.name}</span>
              <span style={{ fontSize: 10, color: "#94A3B8", textTransform: "uppercase" }}>
                {a.name.split(".").pop()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
