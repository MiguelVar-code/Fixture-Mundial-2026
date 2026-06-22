import { useState, useEffect, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { GROUPS, confederations, getAllTeams, getFlagUrl } from "./data/equipos.js";
import fondoBg from "../img/fondo.avif";
import copaIcon from "../img/copa.webp";
import { MATCHES, STADIUMS, hostNations, tournamentFormat } from "./data/partidos.js";
import GroupStage from "./ui/grupos.jsx";
import KnockoutArena from "./ui/bracket.jsx";
import MatchCenter from "./ui/fixture.jsx";
import TeamModal from "./ui/TeamModal.jsx";

export const DS = {
  colors: {
    dark: {
      bg: "#06060F",
      surface: "#0D0D1A",
      surfaceAlt: "#111827",
      border: "rgba(255,255,255,0.08)",
      borderAcc: "rgba(0,212,255,0.3)",
      text: "#F0F4FF",
      textMuted: "#8899BB",
      textDim: "#445566",
      primary: "#00D4FF",
      secondary: "#FFD700",
      accent: "#8B5CF6",
      success: "#10B981",
      error: "#EF4444",
      warning: "#F59E0B",
    },
    light: {
      bg: "#F0F4FF",
      surface: "#FFFFFF",
      surfaceAlt: "#E8EDF8",
      border: "rgba(0,0,0,0.08)",
      borderAcc: "rgba(0,100,200,0.3)",
      text: "#0A0F1E",
      textMuted: "#445577",
      textDim: "#8899BB",
      primary: "#0066CC",
      secondary: "#B8860B",
      accent: "#6D28D9",
      success: "#059669",
      error: "#DC2626",
      warning: "#D97706",
    },
  },
  fonts: {
    display: "'Sora', sans-serif",
    body: "'Inter', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
};

let _theme = "dark";
export function useThemeContext() { return _theme; }

function buildInitialResults() {
  const map = {};
  for (const m of MATCHES) {
    map[m.id] = { ...m };
  }
  return map;
}

export function TeamFlag({ flagCode, flag, size = 32 }) {
  const [imgError, setImgError] = useState(false);
  const url = getFlagUrl(flagCode);
  const showImg = url && !imgError;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size, flexShrink: 0 }}>
      {showImg ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={() => setImgError(true)}
          style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "2px" }}
        />
      ) : (
        <span style={{ fontSize: `${size * 0.75}px`, lineHeight: 1 }}>{flag}</span>
      )}
    </span>
  );
}

export function GlassCard({ children, style = {}, onClick, hover = true }) {
  const [isHovered, setIsHovered] = useState(false);
  const themeCtx = useThemeContext();
  const c = DS.colors[themeCtx];
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hover && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: themeCtx === "dark"
          ? `rgba(13,13,26,${isHovered ? 0.9 : 0.7})`
          : `rgba(255,255,255,${isHovered ? 0.95 : 0.8})`,
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        border: `1px solid ${isHovered ? c.borderAcc : c.border}`,
        borderRadius: "16px",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: isHovered && hover ? "translateY(-3px)" : "translateY(0)",
        boxShadow: isHovered
          ? `0 20px 60px rgba(0,0,0,0.4), 0 0 30px ${themeCtx === "dark" ? "rgba(0,212,255,0.15)" : "rgba(0,100,200,0.1)"}`
          : "0 4px 24px rgba(0,0,0,0.2)",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >{children}</div>
  );
}

function Tag({ label, color, theme }) {
  return (
    <span style={{
      padding: "3px 8px", borderRadius: "6px",
      background: `${color}15`, border: `1px solid ${color}30`,
      fontFamily: DS.fonts.mono, fontSize: "0.65rem",
      color, fontWeight: 600, letterSpacing: "0.05em",
    }}>{label}</span>
  );
}

function SectionHeader({ title, subtitle, icon, theme }) {
  const c = DS.colors[theme];
  return (
    <div style={{ marginBottom: "8px" }}>
      <div style={{
        display: "inline-flex", alignItems: "center", gap: "8px",
        background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)",
        borderRadius: "20px", padding: "5px 14px", marginBottom: "14px",
      }}>
        <span style={{ fontSize: "0.9rem" }}>{icon}</span>
        <span style={{
          fontFamily: DS.fonts.mono, fontSize: "0.65rem", fontWeight: 700,
          color: c.primary, letterSpacing: "0.12em", textTransform: "uppercase",
        }}>{title}</span>
      </div>
      {subtitle && (
        <p style={{ fontFamily: DS.fonts.body, fontSize: "0.9rem", color: c.textMuted }}>{subtitle}</p>
      )}
    </div>
  );
}

function AuroraBackground({ theme }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none",
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: theme === "dark"
          ? "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(0,212,255,0.15) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at -20% 60%, rgba(139,92,246,0.12) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 120% 80%, rgba(255,215,0,0.08) 0%, transparent 70%)"
          : "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(0,100,200,0.12) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at -20% 60%, rgba(109,40,217,0.08) 0%, transparent 70%)",
        animation: "auroraShift 12s ease-in-out infinite alternate",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        background: theme === "dark"
          ? "radial-gradient(ellipse 40% 30% at 80% 30%, rgba(0,212,255,0.08) 0%, transparent 60%)"
          : "none",
        animation: "auroraShift2 8s ease-in-out infinite alternate",
      }} />
    </div>
  );
}

function Particles({ theme }) {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 12}s`,
    duration: `${8 + Math.random() * 10}s`,
    size: `${2 + Math.random() * 4}px`,
    icon: ["⚽", "★", "◆", "●"][Math.floor(Math.random() * 4)],
  }));
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: "absolute",
          left: p.left,
          bottom: 0,
          fontSize: p.size === "6px" ? "14px" : "8px",
          color: theme === "dark" ? "rgba(0,212,255,0.3)" : "rgba(0,100,200,0.2)",
          animation: `particleDrift ${p.duration} ${p.delay} infinite linear`,
        }}>{p.icon}</div>
      ))}
    </div>
  );
}

function CountdownTimer({ theme }) {
  const c = DS.colors[theme];
  const target = new Date("2026-06-11T00:00:00");
  const now = new Date();
  const diff = Math.max(0, target - now);
  const [tick, setTick] = useState({
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    secs: Math.floor((diff % 60000) / 1000),
  });
  useEffect(() => {
    const interval = setInterval(() => {
      const now2 = new Date();
      const diff2 = Math.max(0, target - now2);
      setTick({
        days: Math.floor(diff2 / 86400000),
        hours: Math.floor((diff2 % 86400000) / 3600000),
        mins: Math.floor((diff2 % 3600000) / 60000),
        secs: Math.floor((diff2 % 60000) / 1000),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const units = [
    { label: "DÍAS", value: tick.days },
    { label: "HORAS", value: tick.hours },
    { label: "MIN", value: tick.mins },
    { label: "SEG", value: tick.secs },
  ];
  return (
    <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
      {units.map(u => (
        <div key={u.label} style={{
          background: theme === "dark" ? "rgba(0,212,255,0.08)" : "rgba(0,100,200,0.06)",
          border: `1px solid ${c.borderAcc}`,
          borderRadius: "12px",
          padding: "16px 20px",
          textAlign: "center",
          minWidth: "70px",
          animation: "countdownTick 1s ease-in-out infinite",
        }}>
          <div style={{
            fontFamily: DS.fonts.mono, fontSize: "2rem", fontWeight: 700,
            color: c.primary, lineHeight: 1, marginBottom: "4px",
          }}>{String(u.value).padStart(2, "0")}</div>
          <div style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", fontWeight: 600, letterSpacing: "0.15em", color: c.textMuted }}>{u.label}</div>
        </div>
      ))}
    </div>
  );
}

const NAV_ITEMS = [
  { id: "hub", label: "Hub", icon: "⚡" },
  { id: "tournament", label: "Torneo", icon: "🏆" },
  { id: "matches", label: "Partidos", icon: "📅" },
  { id: "groups", label: "Grupos", icon: "📊" },
  { id: "knockout", label: "Eliminatorias", icon: "🎯" },
  { id: "teams", label: "Selecciones", icon: "🌍" },
  { id: "players", label: "Jugadores Destacados", icon: "⚽" },
];

function NavBar({ current, onNav, theme, onThemeToggle, userName }) {
  const c = DS.colors[theme];
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      background: theme === "dark"
        ? "rgba(6,6,15,0.85)"
        : "rgba(240,244,255,0.85)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: `1px solid ${c.border}`,
    }}>
      <div style={{
        maxWidth: "1400px", margin: "0 auto", padding: "0 20px",
        display: "flex", alignItems: "center", height: "60px", gap: "8px",
      }}>
        <div
          onClick={() => onNav("hub")}
          style={{
            display: "flex", alignItems: "center", gap: "8px",
            cursor: "pointer", marginRight: "16px", flexShrink: 0,
          }}>
          <div style={{
            width: 32, height: 32,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <img src={copaIcon} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <span style={{
            fontFamily: DS.fonts.display, fontWeight: 700, fontSize: "0.95rem",
            color: c.text, letterSpacing: "-0.02em", whiteSpace: "nowrap",
          }}>WC<span style={{ color: c.primary }}>2026</span></span>
        </div>
        <div style={{
          display: "flex", gap: "4px", overflowX: "auto", flex: 1,
          scrollbarWidth: "none",
        }}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onNav(item.id)}
              aria-label={item.label}
              style={{
                background: current === item.id
                  ? (theme === "dark" ? "rgba(0,212,255,0.15)" : "rgba(0,100,200,0.1)")
                  : "transparent",
                border: current === item.id ? `1px solid ${c.borderAcc}` : "1px solid transparent",
                borderRadius: "8px",
                padding: "6px 10px",
                color: current === item.id ? c.primary : c.textMuted,
                fontFamily: DS.fonts.body,
                fontSize: "0.72rem",
                fontWeight: current === item.id ? 600 : 400,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s",
                display: "flex", alignItems: "center", gap: "4px",
                letterSpacing: "0.02em",
              }}
            >
              <span style={{ fontSize: "0.8rem" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0, marginLeft: "8px" }}>
          {userName && (
            <div style={{
              fontFamily: DS.fonts.body, fontSize: "0.72rem", color: c.textMuted,
              background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
              padding: "4px 10px", borderRadius: "20px", border: `1px solid ${c.border}`,
              whiteSpace: "nowrap",
            }}>👤 {userName}</div>
          )}
          <button
            onClick={onThemeToggle}
            aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
            style={{
              background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: `1px solid ${c.border}`, borderRadius: "8px",
              width: 32, height: 32, cursor: "pointer", fontSize: "15px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >{theme === "dark" ? "☀️" : "🌙"}</button>
        </div>
      </div>
    </nav>
  );
}

function LandingScreen({ onEnter, theme }) {
  const c = DS.colors[theme];
  const [name, setName] = useState("");
  const [step, setStep] = useState("intro");

  const handleEnter = () => {
    if (!name.trim()) return;
    localStorage.setItem("wc2026_user", name.trim());
    setStep("welcome");
    setTimeout(() => onEnter(name.trim()), 2000);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "20px", position: "relative", zIndex: 10,
      animation: "fadeIn 0.8s ease-out",
    }}>
      <div style={{
        position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: "400px", height: "400px",
        background: "radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)",
        borderRadius: "50%", pointerEvents: "none",
      }} />

      {step === "intro" ? (
        <div style={{ textAlign: "center", maxWidth: "680px", animation: "fadeInUp 0.8s ease-out" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(0,212,255,0.1)",
            border: "1px solid rgba(0,212,255,0.3)",
            borderRadius: "20px", padding: "6px 16px",
            marginBottom: "32px",
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              background: c.success, animation: "pulse 2s infinite",
            }} />
            <span style={{
              fontFamily: DS.fonts.body, fontSize: "0.72rem", fontWeight: 600,
              letterSpacing: "0.12em", color: c.primary, textTransform: "uppercase",
            }}>FIFA World Cup 2026 • USA · MEX · CAN</span>
          </div>

          <h1 style={{
            fontFamily: DS.fonts.display,
            fontSize: "clamp(2.8rem, 8vw, 6rem)",
            fontWeight: 800,
            lineHeight: 1,
            marginBottom: "8px",
            letterSpacing: "-0.04em",
            background: "linear-gradient(135deg, #F0F4FF 0%, #00D4FF 40%, #8B5CF6 70%, #FFD700 100%)",
            backgroundSize: "200% 200%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            animation: "gradientShift 6s ease infinite",
          }}>
            World Cup<br />Experience
          </h1>

          <div style={{
            fontFamily: DS.fonts.display,
            fontSize: "clamp(2.8rem, 8vw, 6rem)",
            fontWeight: 800, lineHeight: 1, letterSpacing: "-0.04em",
            color: c.secondary, marginBottom: "28px",
            textShadow: `0 0 40px rgba(255,215,0,0.5)`,
          }}>2026</div>

          <p style={{
            fontFamily: DS.fonts.body, fontSize: "1.05rem",
            color: c.textMuted, marginBottom: "48px", lineHeight: 1.6,
          }}>
            Cargá los resultados de los partidos y seguí la tabla en vivo
          </p>

          <div style={{
            display: "flex", gap: "12px", justifyContent: "center",
            flexWrap: "wrap", maxWidth: "480px", margin: "0 auto",
          }}>
            <input
              type="text"
              placeholder="Ingresa tu nombre..."
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleEnter()}
              style={{
                flex: 1, minWidth: "200px",
                background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
                border: `1px solid ${c.borderAcc}`,
                borderRadius: "12px", padding: "14px 20px",
                color: c.text, fontFamily: DS.fonts.body,
                fontSize: "1rem", outline: "none",
              }}
            />
            <button
              onClick={handleEnter}
              disabled={!name.trim()}
              style={{
                background: name.trim()
                  ? `linear-gradient(135deg, ${c.primary}, ${c.accent})`
                  : "rgba(255,255,255,0.1)",
                border: "none", borderRadius: "12px",
                padding: "14px 28px", color: "#fff",
                fontFamily: DS.fonts.display, fontSize: "0.9rem",
                fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed",
                letterSpacing: "0.02em", whiteSpace: "nowrap",
                animation: name.trim() ? "glowPulse 2s ease-in-out infinite" : "none",
              }}
            >Comenzar ⚡</button>
          </div>

          <div style={{
            display: "flex", gap: "20px", justifyContent: "center",
            marginTop: "48px", opacity: 0.6,
          }}>
            {["🇺🇸 Estados Unidos", "🇲🇽 México", "🇨🇦 Canadá"].map(h => (
              <span key={h} style={{
                fontFamily: DS.fonts.body, fontSize: "0.8rem",
                color: c.textMuted, letterSpacing: "0.05em",
              }}>{h}</span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", animation: "scaleIn 0.5s cubic-bezier(0.4,0,0.2,1)" }}>
          <div style={{ fontSize: "4rem", marginBottom: "16px" }}>⚽</div>
          <h2 style={{
            fontFamily: DS.fonts.display, fontSize: "2.5rem", fontWeight: 700,
            color: c.text, letterSpacing: "-0.03em", marginBottom: "8px",
          }}>Bienvenido, <span style={{ color: c.primary }}>{name}</span></h2>
          <p style={{ color: c.textMuted, fontFamily: DS.fonts.body }}>
            Cargá los resultados para empezar...
          </p>
          <div style={{
            width: "60px", height: "3px", borderRadius: "2px",
            background: `linear-gradient(90deg, ${c.primary}, ${c.accent})`,
            margin: "20px auto", animation: "shimmer 1.5s infinite",
            backgroundSize: "200% 100%",
          }} />
        </div>
      )}
    </div>
  );
}

function ExperienceHub({ theme, userName, onNav }) {
  const c = DS.colors[theme];
  const quickLinks = [
    { id: "matches", label: "Cargar Resultados", icon: "📅", desc: "Ingresá los marcadores" },
    { id: "groups", label: "Tabla de Grupos", icon: "📊", desc: "Posiciones en vivo" },
    { id: "knockout", label: "Eliminatorias", icon: "🎯", desc: "Bracket interactivo" },
    { id: "teams", label: "Selecciones", icon: "🌍", desc: "Las 48 selecciones" },
    { id: "players", label: "Jugadores", icon: "⚽", desc: "Explorar plantel" },
  ];
  const stats = [
    { label: "Selecciones", value: "48", icon: "🌍" },
    { label: "Grupos", value: "12", icon: "📊" },
    { label: "Partidos", value: "104", icon: "⚽" },
    { label: "Estadios", value: "16", icon: "🏟️" },
  ];
  return (
    <div style={{ padding: "20px 0", animation: "fadeInUp 0.6s ease-out" }}>
      <div style={{ textAlign: "center", marginBottom: "48px", paddingTop: "20px" }}>
        <div style={{
          display: "inline-block",
          background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)",
          borderRadius: "20px", padding: "5px 14px", marginBottom: "20px",
        }}>
          <span style={{
            fontFamily: DS.fonts.body, fontSize: "0.7rem", fontWeight: 600,
            letterSpacing: "0.12em", color: c.primary, textTransform: "uppercase",
          }}>⚡ Fixture interactivo</span>
        </div>
        <h1 style={{
          fontFamily: DS.fonts.display,
          fontSize: "clamp(2rem, 5vw, 3.5rem)",
          fontWeight: 800, letterSpacing: "-0.04em",
          color: c.text, marginBottom: "8px", lineHeight: 1.1,
        }}>
          Mundial 2026{userName ? `, ${userName}` : ""}<br />
          <span style={{
            background: `linear-gradient(90deg, ${c.primary}, ${c.secondary})`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>cargá tus resultados</span>
        </h1>
        <p style={{ color: c.textMuted, fontFamily: DS.fonts.body, fontSize: "1rem" }}>
          48 selecciones. 12 grupos. Ingresá los marcadores y seguí la tabla en vivo.
        </p>
      </div>

      <GlassCard style={{ padding: "28px", marginBottom: "24px", textAlign: "center" }}>
        <p style={{
          fontFamily: DS.fonts.body, fontSize: "0.72rem", fontWeight: 600,
          letterSpacing: "0.12em", color: c.textMuted, textTransform: "uppercase",
          marginBottom: "16px",
        }}>🏆 Inicio del torneo · 11 de Junio 2026</p>
        <CountdownTimer theme={theme} />
      </GlassCard>

      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: "12px", marginBottom: "24px",
      }}>
        {stats.map(s => (
          <GlassCard key={s.label} style={{ padding: "20px", textAlign: "center" }}>
            <div style={{ fontSize: "1.8rem", marginBottom: "6px" }}>{s.icon}</div>
            <div style={{
              fontFamily: DS.fonts.mono, fontSize: "2rem", fontWeight: 700,
              color: c.primary, lineHeight: 1, marginBottom: "4px",
            }}>{s.value}</div>
            <div style={{ fontFamily: DS.fonts.body, fontSize: "0.72rem", color: c.textMuted }}>{s.label}</div>
          </GlassCard>
        ))}
      </div>

      <h2 style={{
        fontFamily: DS.fonts.display, fontSize: "1.1rem", fontWeight: 700,
        color: c.text, marginBottom: "14px", letterSpacing: "-0.02em",
      }}>Accesos rápidos</h2>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "12px", marginBottom: "32px",
      }}>
        {quickLinks.map(l => (
          <GlassCard key={l.id} style={{ padding: "20px" }} onClick={() => onNav(l.id)}>
            <div style={{ fontSize: "1.8rem", marginBottom: "8px" }}>{l.icon}</div>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "0.9rem", fontWeight: 700,
              color: c.text, marginBottom: "4px",
            }}>{l.label}</div>
            <div style={{ fontFamily: DS.fonts.body, fontSize: "0.75rem", color: c.textMuted }}>{l.desc}</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function TournamentCenter({ theme }) {
  const c = DS.colors[theme];
  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <SectionHeader title="Tournament Center" subtitle="Todo sobre el torneo más grande del mundo" icon="🏆" theme={theme} />

      <h2 style={{ fontFamily: DS.fonts.display, fontSize: "1.2rem", fontWeight: 700, color: c.text, marginBottom: "14px", marginTop: "32px" }}>
        🌎 Países Anfitriones
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px", marginBottom: "32px" }}>
        {hostNations.map(h => (
          <GlassCard key={h.country} style={{ padding: "24px" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "10px" }}>{h.flag}</div>
            <div style={{ fontFamily: DS.fonts.display, fontSize: "1.1rem", fontWeight: 700, color: c.text, marginBottom: "6px" }}>{h.country}</div>
            <div style={{ fontFamily: DS.fonts.mono, fontSize: "0.8rem", color: c.primary, marginBottom: "8px" }}>{h.stadiums} estadios</div>
            <div style={{ fontFamily: DS.fonts.body, fontSize: "0.75rem", color: c.textMuted, lineHeight: 1.5 }}>{h.cities}</div>
          </GlassCard>
        ))}
      </div>

      <h2 style={{ fontFamily: DS.fonts.display, fontSize: "1.2rem", fontWeight: 700, color: c.text, marginBottom: "14px" }}>
        📋 Formato del Torneo
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "32px" }}>
        {tournamentFormat.map((f, i) => (
          <GlassCard key={f.phase} style={{ padding: "18px 22px" }}>
            <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
              <div style={{
                fontSize: "1.4rem", minWidth: "36px", height: "36px",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: `rgba(0,212,255,0.08)`, borderRadius: "8px",
              }}>{f.icon}</div>
              <div>
                <div style={{ fontFamily: DS.fonts.display, fontSize: "0.95rem", fontWeight: 700, color: c.text, marginBottom: "4px" }}>{f.phase}</div>
                <div style={{ fontFamily: DS.fonts.body, fontSize: "0.8rem", color: c.textMuted }}>{f.desc}</div>
              </div>
              <div style={{
                marginLeft: "auto", fontFamily: DS.fonts.mono, fontSize: "0.7rem",
                color: c.accent, opacity: 0.7, alignSelf: "center",
              }}>FASE {i + 1}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      <h2 style={{ fontFamily: DS.fonts.display, fontSize: "1.2rem", fontWeight: 700, color: c.text, marginBottom: "14px" }}>
        🏟️ Estadios
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
        {STADIUMS.map(s => (
          <GlassCard key={s.name} style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
              <span style={{ fontSize: "1.5rem" }}>{s.flag}</span>
              <div style={{ fontFamily: DS.fonts.display, fontSize: "0.88rem", fontWeight: 700, color: c.text }}>{s.name}</div>
            </div>
            <div style={{ fontFamily: DS.fonts.body, fontSize: "0.75rem", color: c.textMuted, marginBottom: "6px" }}>📍 {s.city}</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.75rem", color: c.primary }}>Cap: {s.capacity}</span>
              <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.75rem", color: c.secondary }}>{s.matches} partidos</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function NationalTeams({ theme, onNav }) {
  const c = DS.colors[theme];
  const [filter, setFilter] = useState("ALL");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const allTeams = getAllTeams();
  const filtered = filter === "ALL" ? allTeams : allTeams.filter(t => t.confederation === filter);

  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <SectionHeader title="National Teams" subtitle="Las 48 selecciones clasificadas" icon="🌍" theme={theme} />
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "24px 0" }}>
        {confederations.map(conf => (
          <button key={conf} onClick={() => setFilter(conf)} style={{
            background: filter === conf
              ? `linear-gradient(135deg, ${c.primary}, ${c.accent})`
              : (theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
            border: `1px solid ${filter === conf ? "transparent" : c.border}`,
            borderRadius: "8px", padding: "6px 14px",
            color: filter === conf ? "#fff" : c.textMuted,
            fontFamily: DS.fonts.body, fontSize: "0.75rem",
            fontWeight: 600, cursor: "pointer", letterSpacing: "0.05em",
            transition: "all 0.2s",
          }}>{conf}</button>
        ))}
      </div>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
        gap: "12px",
      }}>
        {filtered.map(team => (
          <GlassCard key={team.name} style={{ padding: "20px", textAlign: "center" }} onClick={() => setSelectedTeam(team)}>
            <div style={{ marginBottom: "10px", display: "flex", justifyContent: "center", animation: "float 3s ease-in-out infinite" }}>
              <TeamFlag flagCode={team.flagCode} flag={team.flag} size={48} />
            </div>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "0.9rem", fontWeight: 700,
              color: c.text, marginBottom: "6px",
            }}>{team.name}</div>
            <div style={{
              display: "inline-block", padding: "3px 10px",
              background: "rgba(0,212,255,0.08)", borderRadius: "10px",
              fontFamily: DS.fonts.mono, fontSize: "0.65rem",
              color: c.primary, letterSpacing: "0.08em",
            }}>{team.confederation}</div>
          </GlassCard>
        ))}
      </div>

      {selectedTeam && (
        <TeamModal team={selectedTeam} theme={theme} onClose={() => setSelectedTeam(null)} />
      )}
    </div>
  );
}

function PlayersHub({ theme, results }) {
  const c = DS.colors[theme];

  const stats = useMemo(() => {
    const scorers = {};
    const assisters = {};
    for (const matchId in results) {
      const m = results[matchId];
      if (!m.goals || m.status !== "played") continue;
      for (const g of m.goals) {
        if (g.scorer && g.scorer.trim() && !g.ownGoal) {
          const name = g.scorer.trim();
          if (!scorers[name]) scorers[name] = { name, goals: 0, teams: new Set() };
          scorers[name].goals++;
          scorers[name].teams.add(g.team === "home" ? m.homeTeam : m.awayTeam);
        }
        if (g.assist && g.assist.trim()) {
          const name = g.assist.trim();
          if (!assisters[name]) assisters[name] = { name, assists: 0, teams: new Set() };
          assisters[name].assists++;
          assisters[name].teams.add(g.team === "home" ? m.homeTeam : m.awayTeam);
        }
      }
    }
    return {
      scorers: Object.values(scorers).sort((a, b) => b.goals - a.goals).slice(0, 15),
      assisters: Object.values(assisters).sort((a, b) => b.assists - a.assists).slice(0, 15),
    };
  }, [results]);

  const empty = stats.scorers.length === 0 && stats.assisters.length === 0;

  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <SectionHeader title="Jugadores Destacados" subtitle="Goleadores y asistidores del torneo" icon="⚽" theme={theme} />

      {empty ? (
        <div style={{
          textAlign: "center", padding: "60px 20px",
          color: c.textMuted, fontFamily: DS.fonts.body, fontSize: "0.85rem",
        }}>
          Aún no hay datos. Cargá los resultados de los partidos con los goles para ver las estadísticas.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
          {/* Goleadores */}
          <div>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "0.85rem", fontWeight: 700,
              color: c.primary, marginBottom: "12px",
            }}>Goleadores</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {stats.scorers.map((p, i) => (
                <GlassCard key={p.name} style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "28px", height: "28px", borderRadius: "50%",
                      background: i < 3
                        ? "linear-gradient(135deg, #FFD700, #FFA500)"
                        : (theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: DS.fonts.mono, fontSize: "0.7rem",
                      fontWeight: 800, color: i < 3 ? "#000" : c.textMuted,
                      flexShrink: 0,
                    }}>{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: DS.fonts.display, fontSize: "0.8rem", fontWeight: 700, color: c.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                      <div style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", color: c.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {Array.from(p.teams).join(" · ")}
                      </div>
                    </div>
                    <div style={{ textAlign: "center", flexShrink: 0 }}>
                      <div style={{ fontFamily: DS.fonts.mono, fontSize: "1.1rem", fontWeight: 700, color: c.primary }}>{p.goals}</div>
                      <div style={{ fontFamily: DS.fonts.body, fontSize: "0.55rem", color: c.textMuted }}>goles</div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>

          {/* Asistidores */}
          <div>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "0.85rem", fontWeight: 700,
              color: c.accent, marginBottom: "12px",
            }}>Asistidores</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {stats.assisters.map((p, i) => (
                <GlassCard key={p.name} style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "28px", height: "28px", borderRadius: "50%",
                      background: i < 3
                        ? "linear-gradient(135deg, #FFD700, #FFA500)"
                        : (theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: DS.fonts.mono, fontSize: "0.7rem",
                      fontWeight: 800, color: i < 3 ? "#000" : c.textMuted,
                      flexShrink: 0,
                    }}>{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: DS.fonts.display, fontSize: "0.8rem", fontWeight: 700, color: c.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                      <div style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", color: c.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {Array.from(p.teams).join(" · ")}
                      </div>
                    </div>
                    <div style={{ textAlign: "center", flexShrink: 0 }}>
                      <div style={{ fontFamily: DS.fonts.mono, fontSize: "1.1rem", fontWeight: 700, color: c.accent }}>{p.assists}</div>
                      <div style={{ fontFamily: DS.fonts.body, fontSize: "0.55rem", color: c.textMuted }}>asistencias</div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}





export default function App() {
  const savedUser = localStorage.getItem("wc2026_user");
  const savedTheme = localStorage.getItem("wc2026_theme") || "dark";

  const [theme, setTheme] = useState(savedTheme);
  const [userName, setUserName] = useState(savedUser);
  const [currentPage, setCurrentPage] = useState(savedUser ? "hub" : "landing");
  const [results, setResults] = useState(() => {
    try {
      const saved = localStorage.getItem("wc2026_results");
      if (saved) return JSON.parse(saved);
    } catch {}
    return buildInitialResults();
  });

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600;700&display=swap";
    document.head.appendChild(link);
    const icon = document.querySelector("link[rel~='icon']") || document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/webp";
    icon.href = copaIcon;
    document.head.appendChild(icon);
    return () => { document.head.removeChild(link); document.head.removeChild(icon); };
  }, []);

  useEffect(() => {
    localStorage.setItem("wc2026_results", JSON.stringify(results));
  }, [results]);

  _theme = theme;
  const c = DS.colors[theme];

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("wc2026_theme", next);
  };

  const handleEnter = (name) => {
    setUserName(name);
    setCurrentPage("hub");
  };

  const handleNav = (page) => setCurrentPage(page);

  const handleUpdateResult = (matchId, updatedMatch) => {
    setResults(prev => {
      if (updatedMatch === undefined) {
        const next = { ...prev };
        delete next[matchId];
        return next;
      }
      return { ...prev, [matchId]: updatedMatch };
    });
  };

  const renderPage = () => {
    const sharedProps = { theme };
    switch (currentPage) {
      case "hub": return <ExperienceHub {...sharedProps} userName={userName} onNav={handleNav} />;
      case "tournament": return <TournamentCenter {...sharedProps} />;
      case "matches": return <MatchCenter {...sharedProps} results={results} onUpdateResult={handleUpdateResult} />;
      case "groups": return <GroupStage {...sharedProps} results={results} />;
      case "knockout": return <KnockoutArena {...sharedProps} results={results} onUpdateResult={handleUpdateResult} />;
      case "teams": return <NationalTeams {...sharedProps} onNav={handleNav} />;
      case "players": return <PlayersHub {...sharedProps} results={results} />;
      default: return <ExperienceHub {...sharedProps} userName={userName} onNav={handleNav} />;
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: theme === "light" ? "rgba(240,244,255,0.7)" : c.bg,
      color: c.text,
      fontFamily: DS.fonts.body,
      transition: "background 0.5s, color 0.5s",
      position: "relative",
    }}>
      <AuroraBackground theme={theme} />
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `url(${fondoBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        opacity: theme === "dark" ? 0.1 : 0.4,
        pointerEvents: "none",
      }} />
      <Particles theme={theme} />

      {currentPage === "landing" ? (
        <LandingScreen onEnter={handleEnter} theme={theme} />
      ) : (
        <>
          <NavBar
            current={currentPage}
            onNav={handleNav}
            theme={theme}
            onThemeToggle={toggleTheme}
            userName={userName}
          />
          <main style={{
            maxWidth: "1200px", margin: "0 auto",
            padding: "80px 20px 40px",
            position: "relative", zIndex: 10,
          }}>
            {renderPage()}
          </main>
        </>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
