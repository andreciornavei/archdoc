import { useState } from "react";
import { projects } from "./data/assessment";
import ProjectsPage from "./components/ProjectsPage";
import Dashboard from "./components/Dashboard";
import DeliverableSection from "./components/DeliverableSection";

type View =
  | { page: "projects" }
  | { page: "project"; slug: string }
  | { page: "deliverable"; projectSlug: string; deliverableId: string };

export default function App() {
  const [view, setView] = useState<View>({ page: "projects" });
  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif", minHeight: "100vh", background: "#F8F8F8" }}>
      <header style={{ background: "#1D2031", color: "#fff", position: "relative" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="36" height="36" rx="8" fill="#4F46E5" />
            <text x="18" y="25" textAnchor="middle" fill="white" fontSize="18" fontWeight="800" fontFamily="'DM Sans', sans-serif">D</text>
          </svg>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", lineHeight: 1.1, letterSpacing: "-0.02em" }}>Discovery Viewer</div>
            <div style={{ fontSize: 13, fontWeight: 400, color: "rgba(255,255,255,0.6)", marginTop: 1 }}>Documentacao Arquitetural</div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #4F46E5 0%, #3B82F6 100%)" }} />
      </header>

      {view.page === "projects" && (
        <ProjectsPage onSelectProject={(slug) => setView({ page: "project", slug })} />
      )}

      {view.page === "project" && (() => {
        const p = projects.find((proj) => proj.slug === view.slug);
        if (!p) return <div style={{ padding: 40, textAlign: "center", color: "#EF4444" }}>Projeto nao encontrado</div>;
        return (
          <Dashboard
            project={p}
            onBack={() => setView({ page: "projects" })}
            onSelectDeliverable={(id) => setView({ page: "deliverable", projectSlug: view.slug, deliverableId: id })}
          />
        );
      })()}

      {view.page === "deliverable" && (() => {
        const p = projects.find((proj) => proj.slug === view.projectSlug);
        const d = p?.deliverables.find((del) => del.id === view.deliverableId);
        if (!d) return <div style={{ padding: 40, textAlign: "center", color: "#EF4444" }}>Entregavel nao encontrado</div>;
        return (
          <DeliverableSection
            deliverable={d}
            onBack={() => setView({ page: "project", slug: view.projectSlug })}
          />
        );
      })()}
    </div>
  );
}
