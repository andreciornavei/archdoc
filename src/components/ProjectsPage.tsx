import { projects, getProjectProgress, type Status } from "../data/assessment";
import ProgressBar from "./ProgressBar";

interface ProjectsPageProps {
  onSelectProject: (slug: string) => void;
}

const statusColor: Record<Status, { bg: string; border: string; text: string }> = {
  "concluido": { bg: "#F0FDF4", border: "#16A34A", text: "#16A34A" },
  "em-andamento": { bg: "#FEF3C7", border: "#F59E0B", text: "#D97706" },
  "pendente-validacao": { bg: "#EFF6FF", border: "#3B82F6", text: "#2563EB" },
  "pendente": { bg: "#F1F5F9", border: "#CBD5E1", text: "#94A3B8" },
};

const statusIcon: Record<Status, string> = {
  "concluido": "✓",
  "em-andamento": "⏳",
  "pendente-validacao": "◎",
  "pendente": "○",
};

export default function ProjectsPage({ onSelectProject }: ProjectsPageProps) {
  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
      {/* Overview */}
      <div style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        marginBottom: 24,
        border: "1px solid #E2E8F0",
      }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: "#1D2031", margin: "0 0 8px", fontFamily: "'DM Sans', sans-serif" }}>
          Discovery Viewer
        </h2>
        <p style={{ fontSize: 13, color: "#64748B", margin: "0 0 16px", lineHeight: 1.6 }}>
          Ferramenta de visualizacao e acompanhamento de documentacao arquitetural.
          Navegue pelos projetos para acessar entregaveis, diagramas e anexos.
        </p>
        <div style={{ display: "flex", gap: 16 }}>
          <StatBadge label="Projetos" count={projects.length} color="#4F46E5" bg="#EEF2FF" />
          <StatBadge
            label="Entregaveis"
            count={projects.reduce((acc, p) => acc + p.deliverables.length, 0)}
            color="#3B82F6"
            bg="#DBEAFE"
          />
        </div>
      </div>

      {/* Project Cards */}
      <h3 style={{ fontSize: 11, fontWeight: 600, color: "#1D2031", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        Projetos
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {projects.map((p) => {
          const progress = getProjectProgress(p);
          const colors = statusColor[p.status];
          return (
            <button
              key={p.slug}
              onClick={() => onSelectProject(p.slug)}
              style={{
                background: "#fff",
                border: `2px solid ${colors.border}`,
                borderRadius: 10,
                padding: 16,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.15s",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(29,32,49,0.10)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "none"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#1D2031" }}>{p.label}</span>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: colors.text,
                  background: colors.bg,
                  padding: "2px 8px",
                  borderRadius: 10,
                }}>
                  {statusIcon[p.status]} {progress}%
                </span>
              </div>
              {p.description && (
                <span style={{ fontSize: 12, color: "#64748B", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {p.description}
                </span>
              )}
              <ProgressBar percent={progress} height={6} showLabel={false} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "#94A3B8" }}>
                  {p.deliverables.length} entregave{p.deliverables.length === 1 ? "l" : "is"}
                </span>
                {p.date && (
                  <span style={{ fontSize: 11, color: "#94A3B8" }}>{p.date}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatBadge({ label, count, color, bg }: { label: string; count: number; color: string; bg: string }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      background: bg,
      padding: "6px 14px",
      borderRadius: 8,
      fontSize: 13,
      fontWeight: 600,
      color,
    }}>
      <span style={{ fontSize: 18, fontWeight: 700 }}>{count}</span>
      {label}
    </div>
  );
}
