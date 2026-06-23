import { useState } from "react";
import { DS } from "../main.jsx";

export function CreateProfileModal({ onSave, onClose, theme }) {
  const c = DS.colors[theme];
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim());
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 3000,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{
        background: theme === "dark" ? "rgba(13,13,26,0.95)" : "#fff",
        border: `1px solid ${c.border}`, borderRadius: "20px",
        maxWidth: "360px", width: "100%", padding: "32px 28px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)", textAlign: "center",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%", margin: "0 auto 16px",
          background: theme === "dark" ? "linear-gradient(135deg,#00D4FF,#8B5CF6)" : "linear-gradient(135deg,#0066CC,#6D28D9)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.6rem",
        }}>👤</div>
        <div style={{ fontFamily: DS.fonts.display, fontSize: "1.1rem", fontWeight: 700, color: c.text, marginBottom: "6px" }}>
          Crear perfil
        </div>
        <div style={{ fontFamily: DS.fonts.body, fontSize: "0.78rem", color: c.textMuted, marginBottom: "24px" }}>
          Ingresa tu nombre para comenzar
        </div>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            maxLength={20}
            style={{
              width: "100%", padding: "12px 16px", boxSizing: "border-box",
              background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              border: `1px solid ${c.borderAcc}`, borderRadius: "12px",
              color: c.text, fontFamily: DS.fonts.body, fontSize: "0.9rem",
              outline: "none", marginBottom: "20px",
            }}
          />
          <button
            type="submit"
            disabled={!name.trim()}
            style={{
              width: "100%", padding: "12px", border: "none", borderRadius: "12px",
              background: !name.trim()
                ? (theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)")
                : (theme === "dark" ? "linear-gradient(135deg,#00D4FF,#8B5CF6)" : "linear-gradient(135deg,#0066CC,#6D28D9)"),
              color: !name.trim() ? c.textMuted : "#fff",
              fontFamily: DS.fonts.body, fontSize: "0.85rem", fontWeight: 600,
              cursor: !name.trim() ? "default" : "pointer",
              transition: "all 0.2s",
            }}
          >
            Comenzar
          </button>
        </form>
      </div>
    </div>
  );
}
