import { useState, useMemo } from "react";
import { DS, TeamFlag } from "../main.jsx";
import { GROUPS } from "../data/equipos.js";
import { calculatePositionsFromMatches } from "../logic/posiciones.js";
import { buildKnockoutBracket } from "../logic/playoffs.js";

const CARD_H = 48;
const CARD_GAP = 4;
const UNIT = CARD_H + CARD_GAP;
const TOTAL_H = 16 * UNIT;

const ROUNDS = [
  { key: "r32", label: "16avos de Final", count: 16 },
  { key: "r16", label: "8avos de Final", count: 8 },
  { key: "qf", label: "Cuartos de Final", count: 4 },
  { key: "sf", label: "Semifinales", count: 2 },
];

function ScoreModal({ match, homeName, awayName, onSave, onClose, theme, c }) {
  const [home, setHome] = useState(match?.homeScore != null ? String(match.homeScore) : "0");
  const [away, setAway] = useState(match?.awayScore != null ? String(match.awayScore) : "0");
  const [penHome, setPenHome] = useState(match?.penalties?.home != null ? String(match.penalties.home) : "");
  const [penAway, setPenAway] = useState(match?.penalties?.away != null ? String(match.penalties.away) : "");
  const isDraw = home !== "" && away !== "" && parseInt(home) === parseInt(away);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: theme === "dark" ? "rgba(13,13,26,0.95)" : "#fff",
        border: `1px solid ${c.border}`, borderRadius: "20px",
        maxWidth: "360px", width: "100%", padding: "28px 24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)", textAlign: "center",
        maxHeight: "80vh", overflowY: "auto",
      }}>
        <div style={{ fontFamily: DS.fonts.display, fontSize: "1rem", fontWeight: 700, color: c.text, marginBottom: "20px" }}>Resultado</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginBottom: isDraw ? "12px" : "24px" }}>
          <span style={{ fontFamily: DS.fonts.body, fontSize: "0.85rem", fontWeight: 600, color: c.text, flex: 1, textAlign: "right" }}>{homeName || "—"}</span>
          <input type="number" min="0" max="20" value={home} onChange={e => setHome(e.target.value)} style={{
            width: "50px", padding: "8px", textAlign: "center",
            background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
            border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
            color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.2rem", fontWeight: 700, outline: "none",
          }} />
          <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.9rem", color: c.textMuted }}>:</span>
          <input type="number" min="0" max="20" value={away} onChange={e => setAway(e.target.value)} style={{
            width: "50px", padding: "8px", textAlign: "center",
            background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
            border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
            color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.2rem", fontWeight: 700, outline: "none",
          }} />
          <span style={{ fontFamily: DS.fonts.body, fontSize: "0.85rem", fontWeight: 600, color: c.text, flex: 1, textAlign: "left" }}>{awayName || "—"}</span>
        </div>

        {isDraw && (
          <div style={{ marginBottom: "16px" }}>
            <div style={{
              fontFamily: DS.fonts.body, fontSize: "0.65rem", fontWeight: 600,
              color: "#F59E0B", letterSpacing: "0.05em", marginBottom: "8px",
              textTransform: "uppercase",
            }}>Penales</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px" }}>
              <input type="number" min="0" max="20" value={penHome} onChange={e => setPenHome(e.target.value)}
                placeholder="0" style={{
                  width: "50px", padding: "8px", textAlign: "center",
                  background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
                  border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
                  color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.2rem", fontWeight: 700, outline: "none",
                }} />
              <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.9rem", color: c.textMuted }}>:</span>
              <input type="number" min="0" max="20" value={penAway} onChange={e => setPenAway(e.target.value)}
                placeholder="0" style={{
                  width: "50px", padding: "8px", textAlign: "center",
                  background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
                  border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
                  color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.2rem", fontWeight: 700, outline: "none",
                }} />
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button onClick={onClose} style={{
            padding: "8px 20px", borderRadius: "10px", border: `1px solid ${c.borderAcc}`,
            background: "transparent", color: c.text, fontFamily: DS.fonts.body,
            fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
          }}>Cancelar</button>
          <button onClick={() => {
            const h = parseInt(home) || 0;
            const a = parseInt(away) || 0;
            const penalties = isDraw ? { home: parseInt(penHome) || 0, away: parseInt(penAway) || 0 } : undefined;
            onSave(h, a, penalties);
          }} style={{
            padding: "8px 20px", borderRadius: "10px", border: "none",
            background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
            color: "#fff", fontFamily: DS.fonts.body, fontSize: "0.75rem", fontWeight: 700, cursor: "pointer",
          }}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

function BracketMatch({ match, onClick, isLast, theme, c }) {
  const isEmpty = !match?.home && !match?.away;
  const hasScore = match?.score != null && match.score[0] != null;
  const isPen = hasScore && match.score[0] === match.score[1] && match.penalties;
  return (
    <div
      role="button"
      tabIndex={isEmpty ? -1 : 0}
      aria-label={isEmpty ? "Partido por definir" : `${match?.home?.name || "—"} vs ${match?.away?.name || "—"}`}
      onClick={isEmpty ? undefined : onClick}
      style={{
      background: theme === "dark" ? "rgba(13,13,26,0.7)" : "rgba(255,255,255,0.8)",
      backdropFilter: "blur(20px) saturate(180%)",
      WebkitBackdropFilter: "blur(20px) saturate(180%)",
      border: `1px solid ${c.border}`, borderRadius: "8px",
      minWidth: "165px", padding: "5px 8px", height: `${CARD_H}px`,
      boxSizing: "border-box",
      boxShadow: isLast ? "0 0 24px rgba(0,212,255,0.15)" : "0 2px 10px rgba(0,0,0,0.12)",
      display: "flex", flexDirection: "column", justifyContent: "center",
      cursor: isEmpty ? "default" : "pointer",
      opacity: isEmpty ? 0.35 : 1, transition: "opacity 0.2s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <TeamFlag flagCode={match?.home?.flagCode} flag={match?.home?.flag} size={14} />
        <span style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", fontWeight: 600, color: c.text, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{match?.home?.name || "—"}</span>
        <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.65rem", fontWeight: 700, color: hasScore ? c.primary : c.textDim, display: "flex", alignItems: "center", gap: "2px" }}>
          {hasScore ? match.score[0] : "-"}{isPen ? <span style={{ fontSize: "0.45rem", color: "#F59E0B" }}>{`(${match.penalties[0]})`}</span> : null}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <TeamFlag flagCode={match?.away?.flagCode} flag={match?.away?.flag} size={14} />
        <span style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", fontWeight: 600, color: c.text, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{match?.away?.name || "—"}</span>
        <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.65rem", fontWeight: 700, color: hasScore ? c.primary : c.textDim, display: "flex", alignItems: "center", gap: "2px" }}>
          {hasScore ? match.score[1] : "-"}{isPen ? <span style={{ fontSize: "0.45rem", color: "#F59E0B" }}>{`(${match.penalties[1]})`}</span> : null}
        </span>
      </div>
    </div>
  );
}

function getWinnerLoser(match, homeScore, awayScore, penalties) {
  if (homeScore > awayScore) return { winner: match.home, loser: match.away };
  if (awayScore > homeScore) return { winner: match.away, loser: match.home };
  if (penalties) {
    if (penalties.home > penalties.away) return { winner: match.home, loser: match.away };
    if (penalties.away > penalties.home) return { winner: match.away, loser: match.home };
  }
  return { winner: null, loser: null };
}

export default function KnockoutArena({ theme, results, onUpdateResult }) {
  const c = DS.colors[theme];
  const [editing, setEditing] = useState(null);

  const bracketData = useMemo(() => {
    const groups = calculatePositionsFromMatches(GROUPS, results);
    const base = buildKnockoutBracket(groups);
    if (!base) return null;

    const br = JSON.parse(JSON.stringify(base));
    const rKeys = ["r32", "r16", "qf", "sf"];

    for (let ri = 0; ri < rKeys.length; ri++) {
      const rk = rKeys[ri];
      const nextRk = ri < rKeys.length - 1 ? rKeys[ri + 1] : null;
      const matches = br[rk];
      for (let i = 0; i < matches.length; i++) {
        const stored = results[`ko-${rk}-${i}`];
        if (!stored || stored.homeScore == null) continue;
        const m = matches[i];
        m.score = [stored.homeScore, stored.awayScore];
        if (stored.penalties) m.penalties = [stored.penalties.home, stored.penalties.away];
        const { winner, loser } = getWinnerLoser(m, stored.homeScore, stored.awayScore, stored.penalties);
        m.winner = winner;
        m.loser = loser;
        if (!winner) continue;
        if (rk === "sf") {
          if (!br.final.home) br.final.home = winner;
          else br.final.away = winner;
        } else if (nextRk) {
          const ni = Math.floor(i / 2);
          if (i % 2 === 0) br[nextRk][ni].home = winner;
          else br[nextRk][ni].away = winner;
        }
      }
    }

    // Final
    const fs = results["ko-final-0"];
    if (fs && fs.homeScore != null) {
      br.final.score = [fs.homeScore, fs.awayScore];
      if (fs.penalties) br.final.penalties = [fs.penalties.home, fs.penalties.away];
      const { winner } = getWinnerLoser(br.final, fs.homeScore, fs.awayScore, fs.penalties);
      br.final.winner = winner;
    }

    // Third place — losers of semifinals
    for (const sm of br.sf) {
      if (sm.winner && sm.loser) {
        if (!br.third.home) br.third.home = sm.loser;
        else br.third.away = sm.loser;
      }
    }
    const ts = results["ko-third-0"];
    if (ts && ts.homeScore != null) {
      br.third.score = [ts.homeScore, ts.awayScore];
      if (ts.penalties) br.third.penalties = [ts.penalties.home, ts.penalties.away];
    }

    return br;
  }, [results]);

  const openEdit = (roundKey, matchIdx, match) => {
    if (!match?.home && !match?.away) return;
    const stored = results[`ko-${roundKey}-${matchIdx}`] || {};
    setEditing({ roundKey, matchIdx, match, ...stored });
  };

  const handleSaveScore = (roundKey, matchIdx, homeScore, awayScore, penalties) => {
    const data = { homeScore, awayScore, round: roundKey, index: matchIdx };
    if (penalties) data.penalties = penalties;
    onUpdateResult(`ko-${roundKey}-${matchIdx}`, data);
    setEditing(null);
  };

  if (!bracketData) {
    return (
      <div style={{ animation: "fadeInUp 0.6s ease-out", textAlign: "center", padding: "80px 20px", color: c.textMuted, fontFamily: DS.fonts.body, fontSize: "0.85rem" }}>
        Completá los resultados de la fase de grupos para ver las eliminatorias.
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <style>{`
        .bracket-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .bracket-scroll::-webkit-scrollbar { display: none; }
      `}</style>
      <div className="bracket-scroll" style={{
        display: "flex", gap: "20px", overflowX: "auto", padding: "20px 16px 40px", alignItems: "flex-start",
      }}>
        {ROUNDS.map(({ key: rk, label, count }) => (
          <div key={rk} style={{ display: "flex", flexDirection: "column", flexShrink: 0, minWidth: "185px" }}>
            <div style={{
              fontFamily: DS.fonts.display, fontSize: "0.6rem", fontWeight: 700,
              color: c.primary, letterSpacing: "0.1em", textAlign: "center",
              marginBottom: "10px", textTransform: "uppercase", whiteSpace: "nowrap",
            }}>{label}</div>
            <div style={{ height: `${TOTAL_H}px`, position: "relative" }}>
              {bracketData[rk].map((match, mi) => {
                const slotH = TOTAL_H / count;
                const top = mi * slotH + (slotH - CARD_H) / 2;
                return (
                  <div key={mi} style={{ position: "absolute", top: `${top}px`, left: 0, right: 0, display: "flex", alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <BracketMatch match={match} onClick={() => openEdit(rk, mi, match)} theme={theme} c={c} />
                    </div>
                    <div style={{
                      color: c.textMuted, fontSize: "0.55rem", marginLeft: "4px", flexShrink: 0,
                    }}>▶</div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div style={{ display: "flex", flexDirection: "column", flexShrink: 0, minWidth: "185px" }}>
          <div style={{
            fontFamily: DS.fonts.display, fontSize: "0.6rem", fontWeight: 700,
            color: c.primary, letterSpacing: "0.1em", textAlign: "center",
            marginBottom: "10px", textTransform: "uppercase", whiteSpace: "nowrap",
          }}>Gran Final</div>
          <div style={{ height: `${TOTAL_H}px`, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: `${TOTAL_H / 2 - CARD_H - 24}px` }}>
              <BracketMatch match={bracketData.final} onClick={() => openEdit("final", 0, bracketData.final)} isLast theme={theme} c={c} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: `${TOTAL_H / 2 + 24}px` }}>
              <div style={{
                fontFamily: DS.fonts.display, fontSize: "0.5rem", fontWeight: 700,
                color: c.textMuted, letterSpacing: "0.1em", textAlign: "center",
                marginBottom: "6px", textTransform: "uppercase", whiteSpace: "nowrap",
              }}>3er & 4to Puesto</div>
              <BracketMatch match={bracketData.third} onClick={() => openEdit("third", 0, bracketData.third)} theme={theme} c={c} />
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <ScoreModal
          match={editing.match}
          homeName={editing.match?.home?.name}
          awayName={editing.match?.away?.name}
          theme={theme} c={c}
          onSave={(hs, as, pen) => handleSaveScore(editing.roundKey, editing.matchIdx, hs, as, pen)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
