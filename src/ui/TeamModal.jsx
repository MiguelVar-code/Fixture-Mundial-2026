import { useState, useEffect } from "react";
import { SQUADS } from "../data/squads.js";
import { DS, useThemeContext } from "../main.jsx";

const THE_SPORTS_DB = "https://www.thesportsdb.com/api/v1/json/3";
const photoCache = new Map();

function getAvatarUrl(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=128`;
}

async function fetchPhotoUrl(name) {
  if (photoCache.has(name)) return photoCache.get(name);
  try {
    const res = await fetch(`${THE_SPORTS_DB}/searchplayers.php?p=${encodeURIComponent(name)}`);
    const data = await res.json();
    const player = data?.player?.[0];
    const thumb = player?.strThumb || player?.strCutout || player?.strPNG;
    if (thumb) {
      const url = thumb.startsWith("http") ? thumb : `https:${thumb}`;
      photoCache.set(name, url);
      return url;
    }
  } catch {}
  photoCache.set(name, null);
  return null;
}

function PlayerCard({ player, theme }) {
  const c = DS.colors[theme];
  const [imgSrc, setImgSrc] = useState(() => getAvatarUrl(player.name));

  useEffect(() => {
    let cancelled = false;
    fetchPhotoUrl(player.name).then(url => {
      if (!cancelled && url) setImgSrc(url);
    });
    return () => { cancelled = true; };
  }, [player.name]);

  const positionColors = {
    POR: "#10B981",
    DEF: "#3B82F6",
    MED: "#F59E0B",
    EXT: "#8B5CF6",
    DEL: "#EF4444",
  };
  const positionLabels = {
    POR: "Portero",
    DEF: "Defensa",
    MED: "Mediocampista",
    EXT: "Extremo",
    DEL: "Delantero",
  };

  return (
    <div style={{
      background: theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
      borderRadius: "12px",
      border: `1px solid ${c.border}`,
      padding: "10px",
      textAlign: "center",
      transition: "all 0.2s",
    }}>
      <div style={{
        width: "64px", height: "64px", borderRadius: "50%",
        margin: "0 auto 8px", overflow: "hidden",
        border: `2px solid ${c.borderAcc}`,
        background: `${positionColors[player.position] || c.primary}20`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <img
          src={imgSrc}
          alt={player.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <div style={{
        fontFamily: DS.fonts.body, fontSize: "0.78rem", fontWeight: 600,
        color: c.text, marginBottom: "4px", lineHeight: 1.2,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{player.name}</div>
      <div style={{
        display: "inline-block", padding: "2px 8px", borderRadius: "6px",
        fontFamily: DS.fonts.mono, fontSize: "0.6rem", fontWeight: 700,
        background: `${positionColors[player.position]}20`,
        color: positionColors[player.position],
        border: `1px solid ${positionColors[player.position]}40`,
      }}>{positionLabels[player.position] || player.position}</div>
    </div>
  );
}

export default function TeamModal({ team, onClose, theme }) {
  const c = DS.colors[theme];
  const squad = SQUADS[team.name] || [];
  const [selectedPos, setSelectedPos] = useState("ALL");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const positions = ["ALL", "POR", "DEF", "MED", "EXT", "DEL"];
  const filtered = selectedPos === "ALL"
    ? squad
    : squad.filter(p => p.position === selectedPos);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      padding: "20px", overflow: "auto",
    }}>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.7)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div style={{
        position: "relative", zIndex: 1,
        width: "100%", maxWidth: "800px",
        marginTop: "60px", marginBottom: "40px",
        background: theme === "dark" ? "#0D0D1A" : "#FFFFFF",
        borderRadius: "16px",
        border: `1px solid ${c.border}`,
        boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
        animation: "fadeInUp 0.3s ease-out",
      }}>
        <style>{`
          @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>

        {/* Header */}
        <div style={{
          padding: "24px",
          borderBottom: `1px solid ${c.border}`,
          display: "flex", alignItems: "center", gap: "14px",
          position: "relative",
        }}>
          <span style={{ fontSize: "2.2rem" }}>{team.flag}</span>
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "1.3rem", fontWeight: 800,
              color: c.text, letterSpacing: "-0.02em",
            }}>{team.name}</div>
            <div style={{
              fontFamily: DS.fonts.mono, fontSize: "0.7rem",
              color: c.primary, letterSpacing: "0.08em", marginTop: "2px",
            }}>{team.confederation} · {squad.length} jugadores</div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: `1px solid ${c.border}`,
              color: c.textMuted, fontSize: "1.2rem", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
            }}
          >✕</button>
        </div>

        {/* Position filter */}
        <div style={{
          padding: "14px 24px",
          borderBottom: `1px solid ${c.border}`,
          display: "flex", gap: "8px", flexWrap: "wrap",
        }}>
          {positions.map(pos => (
            <button
              key={pos}
              onClick={() => setSelectedPos(pos)}
              style={{
                padding: "4px 12px", borderRadius: "8px",
                fontFamily: DS.fonts.mono, fontSize: "0.68rem", fontWeight: 600,
                background: selectedPos === pos
                  ? `linear-gradient(135deg, ${c.primary}, ${c.accent})`
                  : (theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
                border: `1px solid ${selectedPos === pos ? "transparent" : c.border}`,
                color: selectedPos === pos ? "#fff" : c.textMuted,
                cursor: "pointer", letterSpacing: "0.05em",
              }}
            >{pos === "ALL" ? "TODOS" : pos}</button>
          ))}
        </div>

        {/* Players grid */}
        <div style={{
          padding: "20px 24px 24px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
          gap: "12px",
        }}>
          {filtered.map(player => (
            <PlayerCard key={player.id} player={player} theme={theme} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{
            padding: "40px", textAlign: "center",
            fontFamily: DS.fonts.body, fontSize: "0.85rem", color: c.textMuted,
          }}>No hay jugadores para esta posición.</div>
        )}
      </div>
    </div>
  );
}
