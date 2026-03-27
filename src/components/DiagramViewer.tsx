import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import type { MermaidDiagram } from "../discovery";

interface DiagramModalProps {
  diagrams: MermaidDiagram[];
  onClose: () => void;
}

mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
});

export default function DiagramModal({ diagrams, onClose }: DiagramModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = diagrams[selectedIndex];

  useEffect(() => {
    if (!containerRef.current || !current) return;

    const el = containerRef.current;
    el.innerHTML = "";

    const id = `mermaid-${Date.now()}`;
    mermaid.render(id, current.content).then(({ svg }) => {
      el.innerHTML = svg;
      const svgEl = el.querySelector("svg");
      if (svgEl) {
        svgEl.style.maxWidth = "100%";
        svgEl.style.height = "auto";
      }
    }).catch(() => {
      el.innerHTML = `<pre style="color:#EF4444;white-space:pre-wrap">${current.content}</pre>`;
    });
  }, [current]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!current) return null;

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
        cursor: "zoom-out",
      }}
    >
      {/* Header */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {diagrams.length === 1 ? (
            <span style={{
              background: "#DBEAFE",
              color: "#1D4ED8",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {current.name}
            </span>
          ) : (
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              style={{
                background: "#DBEAFE",
                color: "#1D4ED8",
                border: "none",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {diagrams.map((d, i) => (
                <option key={d.name} value={i}>{d.name}</option>
              ))}
            </select>
          )}
        </div>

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
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          ✕ Fechar
        </button>
      </div>

      {/* Diagram */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          flex: 1,
          overflow: "auto",
          padding: 24,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          cursor: "default",
        }}
      >
        <div
          ref={containerRef}
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 24,
            overflow: "auto",
            maxWidth: "95vw",
            width: "100%",
          }}
        />
      </div>
    </div>
  );
}
