import { useState, useRef, useEffect } from "react";
import { DS } from "../main.jsx";
import { useProfileStore } from "../entities/profile/store.js";
import { CreateProfileModal } from "./CreateProfileModal.jsx";
import fondoBg from "../../img/fondo.avif";

export function ProfileSelector({ theme }) {
  const c = DS.colors[theme];
  const [showCreate, setShowCreate] = useState(false);
  const [editName, setEditName] = useState(null);
  const [editValue, setEditValue] = useState("");
  const editRef = useRef(null);
  const profiles = useProfileStore((s) => s.profiles);
  const createProfile = useProfileStore((s) => s.createProfile);
  const switchProfile = useProfileStore((s) => s.switchProfile);
  const deleteProfile = useProfileStore((s) => s.deleteProfile);

  useEffect(() => {
    if (editName && editRef.current) editRef.current.focus();
  }, [editName]);

  const handleEditDone = (id) => {
    if (editValue.trim()) {
      useProfileStore.setState((state) => ({
        profiles: state.profiles.map((p) =>
          p.id === id ? { ...p, name: editValue.trim() } : p
        ),
      }));
    }
    setEditName(null);
    setEditValue("");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: theme === "light" ? "rgba(240,244,255,0.7)" : c.bg,
      color: c.text, fontFamily: DS.fonts.body,
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "40px 20px", position: "relative",
    }}>
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `url(${fondoBg})`,
        backgroundSize: "cover", backgroundPosition: "center",
        opacity: theme === "dark" ? 0.1 : 0.4, pointerEvents: "none",
      }} />
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: "500px", width: "100%" }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%", margin: "0 auto 20px",
          background: "linear-gradient(135deg,#00D4FF,#8B5CF6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2rem", boxShadow: "0 0 40px rgba(0,212,255,0.3)",
        }}>🏆</div>
        <h1 style={{
          fontFamily: DS.fonts.display, fontSize: "1.6rem", fontWeight: 800,
          color: c.text, margin: "0 0 4px", letterSpacing: "-0.03em",
        }}>Mundial <span style={{ color: c.primary }}>2026</span></h1>
        <p style={{
          fontFamily: DS.fonts.body, fontSize: "0.85rem", color: c.textMuted,
          margin: "0 0 32px",
        }}>
          ¿Quién está pronosticando?
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {profiles.map((p) => (
            <div
              key={p.id}
              onClick={() => switchProfile(p.id)}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "14px 18px", borderRadius: "16px", cursor: "pointer",
                background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                border: `1px solid ${c.border}`,
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = theme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"}
              onMouseLeave={(e) => e.currentTarget.style.background = theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)"}
            >
              <span style={{ fontSize: "1.3rem" }}>👤</span>
              {editName === p.id ? (
                <input
                  ref={editRef}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={() => handleEditDone(p.id)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleEditDone(p.id); if (e.key === "Escape") setEditName(null); }}
                  onClick={(e) => e.stopPropagation()}
                  maxLength={20}
                  style={{
                    flex: 1, padding: "4px 8px", border: `1px solid ${c.borderAcc}`,
                    borderRadius: "6px", background: theme === "dark" ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.8)",
                    color: c.text, fontFamily: DS.fonts.body, fontSize: "0.9rem", outline: "none",
                  }}
                />
              ) : (
                <span style={{ flex: 1, fontFamily: DS.fonts.body, fontSize: "0.9rem", fontWeight: 500, textAlign: "left" }}>
                  {p.name}
                </span>
              )}
              <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditName(p.id);
                    setEditValue(p.name);
                  }}
                  style={{ cursor: "pointer", opacity: 0.5, fontSize: "0.85rem" }}
                  title="Renombrar"
                >✏️</span>
                <span
                  onClick={(e) => { e.stopPropagation(); deleteProfile(p.id); }}
                  style={{ cursor: "pointer", opacity: 0.5, fontSize: "0.85rem" }}
                  title="Eliminar"
                >🗑️</span>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowCreate(true)}
          style={{
            marginTop: "24px", width: "100%", padding: "14px", border: `2px dashed ${c.borderAcc}`,
            borderRadius: "16px", background: "transparent",
            color: c.primary, fontFamily: DS.fonts.body, fontSize: "0.85rem", fontWeight: 600,
            cursor: "pointer", transition: "all 0.2s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = theme === "dark" ? "rgba(0,212,255,0.08)" : "rgba(0,100,200,0.06)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
        >
          + Nuevo perfil
        </button>
      </div>

      {showCreate && (
        <CreateProfileModal
          theme={theme}
          onSave={(name) => { createProfile(name); setShowCreate(false); }}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}
