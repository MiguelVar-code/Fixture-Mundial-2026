import { useState, useRef, useEffect } from "react";
import { useProfileStore } from "../entities/profile/store.js";
import { DS } from "../main.jsx";

export function ProfileSwitcher({ theme }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const profiles = useProfileStore((s) => s.profiles);
  const activeId = useProfileStore((s) => s.activeProfileId);
  const switchProfile = useProfileStore((s) => s.switchProfile);
  const logout = useProfileStore((s) => s.logout);
  const activeProfile = profiles.find((p) => p.id === activeId);
  const c = DS.colors[theme];

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Cambiar perfil"
        style={{
          background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
          border: `1px solid ${c.border}`, borderRadius: "20px",
          padding: "4px 12px 4px 8px",
          cursor: "pointer", display: "flex", alignItems: "center", gap: "6px",
          color: c.text, fontFamily: DS.fonts.body, fontSize: "0.72rem", fontWeight: 500,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ fontSize: "0.85rem" }}>👤</span>
        {activeProfile?.name || "Perfil"}
        <span style={{ fontSize: "0.6rem", opacity: 0.6, marginLeft: "2px" }}>▾</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 1100,
            background: theme === "dark" ? "rgba(13,13,26,0.96)" : "rgba(255,255,255,0.96)",
            border: `1px solid ${c.border}`, borderRadius: "12px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            minWidth: "180px", padding: "6px", backdropFilter: "blur(20px)",
          }}
        >
          {profiles.length === 0 && (
            <div style={{ padding: "12px 14px", color: c.textMuted, fontSize: "0.75rem" }}>
              Sin perfiles
            </div>
          )}
          {profiles.map((p) => {
            const active = p.id === activeId;
            return (
              <button
                key={p.id}
                onClick={() => { switchProfile(p.id); setOpen(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: "8px", width: "100%",
                  padding: "8px 12px", border: "none", borderRadius: "8px",
                  background: active ? (theme === "dark" ? "rgba(0,212,255,0.12)" : "rgba(0,100,200,0.08)") : "transparent",
                  cursor: "pointer", color: active ? c.primary : c.text, fontFamily: DS.fonts.body,
                  fontSize: "0.78rem", fontWeight: active ? 600 : 400, textAlign: "left",
                }}
              >
                <span>👤</span>
                <span style={{ flex: 1 }}>{p.name}</span>
                {active && <span style={{ fontSize: "0.65rem", color: c.primary }}>✓</span>}
              </button>
            );
          })}
          <div style={{ height: "1px", background: c.border, margin: "4px 8px" }} />
          <button
            onClick={() => { logout(); setOpen(false); }}
            style={{
              display: "flex", alignItems: "center", gap: "8px", width: "100%",
              padding: "8px 12px", border: "none", borderRadius: "8px",
              background: "transparent", cursor: "pointer", color: c.error,
              fontFamily: DS.fonts.body, fontSize: "0.78rem", textAlign: "left",
            }}
          >
            <span>🚪</span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      )}
    </div>
  );
}
