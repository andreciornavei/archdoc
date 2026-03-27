import { type Project, type Status, getDeliverableProgress, getProjectProgress } from "../data/assessment";
import ProgressBar from "./ProgressBar";

interface DashboardProps {
  project: Project;
  onBack: () => void;
  onSelectDeliverable: (id: string) => void;
}

const statusIcon: Record<Status, string> = {
  "concluido": "✓",
  "em-andamento": "⏳",
  "pendente-validacao": "◎",
  "pendente": "○",
};

const statusColor: Record<Status, { bg: string; border: string; text: string }> = {
  "concluido": { bg: "#F0FDF4", border: "#16A34A", text: "#16A34A" },
  "em-andamento": { bg: "#FEF3C7", border: "#F59E0B", text: "#D97706" },
  "pendente-validacao": { bg: "#EFF6FF", border: "#3B82F6", text: "#2563EB" },
  "pendente": { bg: "#F1F5F9", border: "#CBD5E1", text: "#94A3B8" },
};

export default function Dashboard({ project, onBack, onSelectDeliverable }: DashboardProps) {
  const progress = getProjectProgress(project);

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
        ← Voltar aos Projetos
      </button>

      {/* Project Header */}
      <div style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        marginBottom: 24,
        border: "1px solid #E2E8F0",
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1D2031", margin: "0 0 4px", fontFamily: "'DM Sans', sans-serif" }}>
          {project.label}
        </h2>
        {project.description && (
          <p style={{ fontSize: 13, color: "#64748B", margin: "0 0 16px", whiteSpace: "pre-line" }}>{project.description}</p>
        )}
        <ProgressBar percent={progress} height={12} />
        <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
          <StatBadge label="Entregaveis" count={project.deliverables.length} color="#3B82F6" bg="#DBEAFE" />
          <StatBadge
            label="Concluidos"
            count={project.deliverables.filter((d) => d.status === "concluido").length}
            color="#16A34A"
            bg="#F0FDF4"
          />
        </div>
      </div>

      {/* Deliverable Cards */}
      <h3 style={{ fontSize: 11, fontWeight: 600, color: "#1D2031", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        Entregaveis
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {project.deliverables.map((d) => {
          const dp = getDeliverableProgress(d);
          const colors = statusColor[d.status];
          return (
            <button
              key={d.id}
              onClick={() => onSelectDeliverable(d.id)}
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
                <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}>{d.id}.</span>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: colors.text,
                  background: colors.bg,
                  padding: "2px 8px",
                  borderRadius: 10,
                }}>
                  {statusIcon[d.status]} {dp}%
                </span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1D2031" }}>{d.label}</span>
              <ProgressBar percent={dp} height={6} showLabel={false} />
              <span style={{ fontSize: 11, color: "#94A3B8" }}>
                {d.items.length > 0 ? `${d.items.length} sub-itens` : "Entregavel unico"}
              </span>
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
