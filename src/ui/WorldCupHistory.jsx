import { useRef, useEffect, useState } from "react";
import { DS } from "../main.jsx";
import { getFlagUrl } from "../data/equipos.js";
import { WORLD_CUP_EDITIONS, getChampionTitles } from "../shared/data/world-cup-history.js";

const champImageModules = import.meta.glob("../../img/Selecciones/*.jpg", { eager: true });

function getChampImage(year) {
  const mod = champImageModules[`../../img/Selecciones/${year}.jpg`];
  return mod?.default || null;
}

function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); obs.unobserve(el); }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function ChronoNode({ theme }) {
  const c = DS.colors[theme];
  return (
    <div style={{
      width: "18px", height: "18px", borderRadius: "50%", flexShrink: 0,
      background: `linear-gradient(135deg, ${c.primary}, ${c.accent})`,
      boxShadow: `0 0 12px ${c.primary}60, 0 0 24px ${c.primary}30`,
      border: `3px solid ${theme === "dark" ? "#06060F" : "#FFFFFF"}`,
      position: "relative", zIndex: 2,
      transition: "transform 0.3s, box-shadow 0.3s",
    }} />
  );
}

function YearFlag({ year, theme }) {
  const c = DS.colors[theme];
  const isFuture = year === 2026;
  return (
    <div style={{
      fontFamily: DS.fonts.mono, fontSize: "1.4rem", fontWeight: 900,
      color: isFuture ? c.textDim : c.text,
      letterSpacing: "-0.04em", lineHeight: 1, whiteSpace: "nowrap",
      textAlign: "right",
    }}>
      {year}
      {isFuture && (
        <span style={{ fontSize: "0.6rem", color: c.textDim, fontWeight: 400, display: "block", marginTop: "4px" }}>
          PRÓXIMAMENTE
        </span>
      )}
    </div>
  );
}

function ChampPhoto({ champion, flag, theme, year }) {
  const c = DS.colors[theme];
  const imgUrl = getChampImage(year);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="champ-photo" style={{
      position: "relative", width: "100%", paddingTop: "56%",
      borderRadius: "12px", overflow: "hidden",
      border: `1px solid ${c.border}`,
      cursor: "pointer", transition: "all 0.4s",
    }}>
      {imgUrl ? (
        <>
          <img
            src={imgUrl}
            alt={`${champion} ${year}`}
            onLoad={() => setLoaded(true)}
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%", objectFit: "cover",
              opacity: loaded ? 1 : 0,
              transition: "opacity 0.5s",
            }}
          />
          {!loaded && (
            <div style={{
              position: "absolute", inset: 0,
              background: `linear-gradient(135deg, ${c.primary}20, ${c.accent}15)`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ fontSize: "2.8rem" }}>{flag}</span>
            </div>
          )}
        </>
      ) : (
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(135deg, ${c.primary}20, ${c.accent}15)`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: "8px",
        }}>
          <span className="champ-photo-flag" style={{
            display: "block", fontSize: "2.8rem",
            transition: "transform 0.4s",
          }}>{flag}</span>
          <span style={{
            fontFamily: DS.fonts.body, fontSize: "0.7rem", fontWeight: 600,
            color: c.textMuted, letterSpacing: "0.05em",
          }}>{champion}</span>
        </div>
      )}
      <div className="champ-glare" style={{
        position: "absolute", inset: 0, borderRadius: "12px",
        background: `linear-gradient(135deg, transparent 40%, ${c.primary}15 100%)`,
        opacity: 0, transition: "opacity 0.4s",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", inset: 0, borderRadius: "12px",
        boxShadow: `inset 0 0 30px ${c.primary}10`,
        pointerEvents: "none",
      }} />
    </div>
  );
}

function FinalCard({ edition, theme }) {
  const c = DS.colors[theme];
  return (
    <div style={{
      width: "100%",
      background: theme === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
      borderRadius: "16px",
      border: `1px solid ${c.border}`,
      padding: "18px",
      backdropFilter: "blur(12px)",
      transition: "all 0.3s",
    }}>
      <div style={{
        fontFamily: DS.fonts.mono, fontSize: "0.6rem",
        color: c.textDim, letterSpacing: "0.08em", marginBottom: "10px",
      }}>
        <span role="img" aria-label="host">🌍</span> {edition.host}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "6px" }}>
          <div style={{
            fontFamily: DS.fonts.display, fontSize: "0.9rem", fontWeight: 700,
            color: c.text, textAlign: "right",
          }}>{edition.champion}</div>
          <img src={getFlagUrl(edition.champCode)} alt={edition.champion} style={{ width: "28px", height: "21px", borderRadius: "3px", objectFit: "cover" }} />
        </div>
        <div style={{
          fontFamily: DS.fonts.mono, fontSize: "0.85rem", fontWeight: 700,
          color: c.primary, textAlign: "center", whiteSpace: "nowrap",
          padding: "4px 10px",
          background: `${c.primary}10`,
          borderRadius: "8px",
          border: `1px solid ${c.primary}20`,
        }}>{edition.score}</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-start", gap: "6px" }}>
          <img src={getFlagUrl(edition.ruCode)} alt={edition.runnerUp} style={{ width: "28px", height: "21px", borderRadius: "3px", objectFit: "cover" }} />
          <div style={{
            fontFamily: DS.fonts.display, fontSize: "0.9rem", fontWeight: 600,
            color: c.textMuted, textAlign: "left",
          }}>{edition.runnerUp}</div>
        </div>
      </div>
      {edition.note && (
        <div style={{
          fontFamily: DS.fonts.body, fontSize: "0.65rem", fontStyle: "italic",
          color: c.textDim, marginBottom: "10px", textAlign: "center",
        }}>{edition.note}</div>
      )}
      {edition.description && (
        <div style={{
          fontFamily: DS.fonts.body, fontSize: "0.68rem", lineHeight: 1.5,
          color: c.textMuted, marginBottom: "12px", textAlign: "center",
          maxWidth: "100%",
        }}>{edition.description}</div>
      )}
      <ChampPhoto champion={edition.champion} flag={edition.champFlag} theme={theme} year={edition.year} />
    </div>
  );
}

function TimelineEntry({ edition, index, theme }) {
  const [ref, inView] = useInView(0.08);
  const isLeft = index % 2 === 0;

  return (
    <div ref={ref} style={{
      position: "relative", marginBottom: "40px",
      opacity: inView ? 1 : 0,
      transform: inView ? "translateX(0)" : `translateX(${isLeft ? "-40px" : "40px"})`,
      transition: "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1)",
    }}>
      <div className="tl-row" style={{
        display: "flex", alignItems: "flex-start",
      }}>
        {/* Left column — hidden on mobile */}
        <div className="tl-col tl-col-left" style={{
          flex: "1 1 0", minWidth: 0, display: "flex",
          justifyContent: "flex-end", paddingRight: "8px",
        }}>
          <div className="tl-col-inner" style={{ maxWidth: "380px" }}>
            {isLeft ? <YearFlag year={edition.year} theme={theme} /> : <FinalCard edition={edition} theme={theme} />}
          </div>
        </div>

        {/* Center node */}
        <div className="tl-node-col" style={{
          width: "20px", flexShrink: 0,
          display: "flex", flexDirection: "column", alignItems: "center",
          position: "relative", paddingTop: "8px",
        }}>
          <ChronoNode theme={theme} />
        </div>

        {/* Right column — hidden on mobile */}
        <div className="tl-col tl-col-right" style={{
          flex: "1 1 0", minWidth: 0, display: "flex",
          justifyContent: "flex-start", paddingLeft: "8px",
        }}>
          <div className="tl-col-inner" style={{ maxWidth: "380px" }}>
            {isLeft ? <FinalCard edition={edition} theme={theme} /> : <YearFlag year={edition.year} theme={theme} />}
          </div>
        </div>

        {/* Mobile column — always shows both stacked */}
        <div className="tl-col-mobile" style={{
          flex: "1 1 0", minWidth: 0, display: "none",
          flexDirection: "column", gap: "12px", paddingLeft: "12px",
        }}>
          <YearFlag year={edition.year} theme={theme} />
          <FinalCard edition={edition} theme={theme} />
        </div>
      </div>
    </div>
  );
}

export default function WorldCupHistory({ theme }) {
  const c = DS.colors[theme];
  const titles = getChampionTitles();
  const [heroRef, heroInView] = useInView(0.1);

  return (
    <div style={{ position: "relative", paddingBottom: "60px" }}>
      <style>{`
        .tl-row {
          position: relative;
        }
        .tl-col-inner {
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .tl-col-inner:hover {
          transform: translateY(-2px);
        }
        .tl-col-inner:hover ~ .tl-node-col > div,
        .tl-node-col:hover > div {
          transform: scale(1.3);
          box-shadow: 0 0 20px ${c.primary}80, 0 0 40px ${c.primary}40;
        }
        .tl-col-inner:hover .champ-photo {
          border-color: ${c.primary}40;
          box-shadow: 0 4px 20px ${c.primary}20;
        }
        .tl-col-inner:hover .champ-photo-flag {
          transform: scale(1.15);
        }
        .tl-col-inner:hover .champ-glare {
          opacity: 1 !important;
        }

        @media (max-width: 767px) {
          .tl-col-left, .tl-col-right {
            display: none !important;
          }
          .tl-col-mobile {
            display: flex !important;
          }
          .tl-node-col {
            width: 16px !important;
            padding-top: 4px !important;
          }
        }
        @media (max-width: 480px) {
          .tl-node-col {
            width: 14px !important;
          }
          .tl-col-mobile {
            padding-left: 8px !important;
          }
        }
      `}</style>

      {/* Header */}
      <div ref={heroRef} style={{
        opacity: heroInView ? 1 : 0,
        transform: `translateY(${heroInView ? "0" : "30px"})`,
        transition: "opacity 0.8s ease-out, transform 0.8s ease-out",
        marginBottom: "32px",
      }}>
        <div style={{
          fontFamily: DS.fonts.display, fontSize: "1.8rem", fontWeight: 800,
          color: c.text, marginBottom: "8px",
          display: "flex", alignItems: "center", gap: "12px",
        }}>
          <span>🏆</span>
          <span>Historia de los Mundiales</span>
        </div>
        <div style={{
          fontFamily: DS.fonts.body, fontSize: "0.85rem", color: c.textMuted,
        }}>
          Todos los campeones desde 1930 hasta la actualidad — 22 ediciones de gloria
        </div>
      </div>

      {/* Champions summary */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: "8px",
        marginBottom: "40px",
        opacity: heroInView ? 1 : 0,
        transform: `translateY(${heroInView ? "0" : "30px"})`,
        transition: "opacity 0.8s ease-out 0.1s, transform 0.8s ease-out 0.1s",
      }}>
        {titles.map(({ name, titles: count, code }) => (
          <div key={name} style={{
            padding: "6px 14px", borderRadius: "10px",
            background: `linear-gradient(135deg, ${c.primary}12, ${c.accent}12)`,
            border: `1px solid ${c.border}`,
            fontFamily: DS.fonts.body, fontSize: "0.75rem",
            color: c.text, display: "flex", alignItems: "center", gap: "6px",
          }}>
            <img src={getFlagUrl(code)} alt={name} style={{ width: "20px", height: "15px", borderRadius: "2px", objectFit: "cover" }} />
            <span style={{ fontWeight: 600 }}>{name}</span>
            <span style={{
              fontFamily: DS.fonts.mono, fontSize: "0.65rem",
              color: c.primary, fontWeight: 700,
            }}>×{count}</span>
          </div>
        ))}
      </div>



      {/* Timeline */}
      <div style={{ position: "relative" }}>
        {/* Central vertical line */}
        <div style={{
          position: "absolute", left: "50%", top: "8px", bottom: "8px",
          width: "3px",
          background: `linear-gradient(to bottom, ${c.primary}50, ${c.accent}50, transparent)`,
          boxShadow: `0 0 12px ${c.primary}30`,
          transform: "translateX(-50%)",
          borderRadius: "2px",
          zIndex: 0,
        }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          {WORLD_CUP_EDITIONS.map((ed, i) => (
            <TimelineEntry key={ed.year} edition={ed} index={i} theme={theme} />
          ))}
        </div>
      </div>
    </div>
  );
}
