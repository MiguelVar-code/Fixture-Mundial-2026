import { useState, useMemo, useEffect } from "react";
import { DS, TeamFlag } from "../main.jsx";
import { MATCHES } from "../data/partidos.js";
import { GROUPS } from "../data/equipos.js";
import { SQUADS } from "../data/squads.js";
import { calculatePositionsFromMatches } from "../logic/posiciones.js";
import { buildKnockoutBracket, simulateKnockoutRound, applyStoredScores } from "../logic/playoffs.js";

function compareChrono(a, b) {
  if (a.date !== b.date) return a.date.localeCompare(b.date);
  return a.time.localeCompare(b.time);
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

function ResultModal({ match, onClose, onSave, theme, c }) {
  const [home, setHome] = useState(match.homeScore != null ? String(match.homeScore) : "");
  const [away, setAway] = useState(match.awayScore != null ? String(match.awayScore) : "");
  const [goals, setGoals] = useState(() => {
    if (match.goals && match.goals.length > 0) {
      return match.goals.map(g => ({ ...g }));
    }
    return [];
  });

  const hScore = parseInt(home, 10) || 0;
  const aScore = parseInt(away, 10) || 0;
  const totalScore = hScore + aScore;

  useEffect(() => {
    const needed = totalScore - goals.length;
    if (needed > 0) {
      setGoals(prev => [...prev, ...Array(needed).fill(null).map(() => ({ team: "home", scorer: "", assist: "", minute: "", ownGoal: false }))]);
    }
  }, [home, away]);

  const homeGoalCount = goals.filter(g => (g.team === "home" && !g.ownGoal) || (g.team === "away" && g.ownGoal)).length;
  const awayGoalCount = goals.filter(g => (g.team === "away" && !g.ownGoal) || (g.team === "home" && g.ownGoal)).length;
  const allScorersFilled = goals.every(g => g.scorer && g.scorer.trim() !== "");
  const canSave = home !== "" && away !== "" && allScorersFilled;

  const updateGoal = (idx, field, value) => {
    if (field === "team") {
      const current = goals[idx].team;
      if (current === "home" && value === "away" && hScore > 0 && homeGoalCount - 1 === 0) return;
      if (current === "away" && value === "home" && aScore > 0 && awayGoalCount - 1 === 0) return;
    }
    setGoals(prev => prev.map((g, i) => i === idx ? { ...g, [field]: value } : g));
  };

  const removeGoal = (idx) => {
    setGoals(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (isNaN(hScore) || isNaN(aScore) || hScore < 0 || aScore < 0) return;
    onSave(match.id, { ...match, homeScore: hScore, awayScore: aScore, status: "played", goals });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 2000,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: theme === "dark" ? "rgba(13,13,26,0.95)" : "#fff",
          border: `1px solid ${c.border}`,
          borderRadius: "20px", maxWidth: "500px", width: "100%",
          padding: "28px 24px", boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          maxHeight: "80vh", overflowY: "auto",
        }}
      >
        {/* Header: teams */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: "16px", marginBottom: "24px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <TeamFlag flagCode={match.homeFlagCode} flag={match.homeFlag} size={32} />
            <span style={{ fontFamily: DS.fonts.body, fontSize: "0.95rem", fontWeight: 700, color: c.text }}>{match.homeTeam}</span>
          </div>
          <span style={{ fontFamily: DS.fonts.mono, fontSize: "0.7rem", color: c.textMuted }}>vs</span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontFamily: DS.fonts.body, fontSize: "0.95rem", fontWeight: 700, color: c.text }}>{match.awayTeam}</span>
            <TeamFlag flagCode={match.awayFlagCode} flag={match.awayFlag} size={32} />
          </div>
        </div>

        {/* Score inputs */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: "12px", marginBottom: "20px",
        }}>
          <input
            type="number" min="0" max="99"
            value={home}
            onChange={e => setHome(e.target.value)}
            style={{
              width: "60px", padding: "8px", textAlign: "center",
              background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
              color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.3rem",
              fontWeight: 700, outline: "none",
            }}
          />
          <span style={{ fontFamily: DS.fonts.mono, fontSize: "1rem", color: c.textMuted }}>:</span>
          <input
            type="number" min="0" max="99"
            value={away}
            onChange={e => setAway(e.target.value)}
            style={{
              width: "60px", padding: "8px", textAlign: "center",
              background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              border: `1px solid ${c.borderAcc}`, borderRadius: "10px",
              color: c.text, fontFamily: DS.fonts.mono, fontSize: "1.3rem",
              fontWeight: 700, outline: "none",
            }}
          />
        </div>

        {/* Goals section */}
        <div style={{
          padding: "14px", borderRadius: "12px", marginBottom: "20px",
          background: theme === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
          border: `1px solid ${c.border}`,
        }}>
          <div style={{
            fontFamily: DS.fonts.body, fontSize: "0.7rem", fontWeight: 600,
            color: c.textMuted, marginBottom: "10px", letterSpacing: "0.05em",
          }}>GOLES</div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {goals.map((g, idx) => {
              const squad = SQUADS[g.team === "home" ? match.homeTeam : match.awayTeam] || [];
              return (
                <div key={idx} style={{
                  display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap",
                }}>
                  <select
                    value={g.team}
                    onChange={e => updateGoal(idx, "team", e.target.value)}
                    style={{
                      padding: "5px 6px", borderRadius: "6px",
                      border: `1px solid ${c.borderAcc}`,
                      background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                      color: c.text, fontSize: "0.7rem", fontFamily: DS.fonts.body,
                      outline: "none", cursor: "pointer",
                    }}
                  >
                    <option value="home" style={{ color: theme === "dark" ? "#000" : "#111" }}>{match.homeTeam}</option>
                    <option value="away" style={{ color: theme === "dark" ? "#000" : "#111" }}>{match.awayTeam}</option>
                  </select>

                  <select
                    value={g.scorer}
                    onChange={e => updateGoal(idx, "scorer", e.target.value)}
                    style={{
                      flex: 1, minWidth: "100px", padding: "5px 8px", borderRadius: "6px",
                      border: g.scorer ? `1px solid ${c.borderAcc}` : "1px solid rgba(239,68,68,0.4)",
                      background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                      color: c.text, fontSize: "0.7rem", fontFamily: DS.fonts.body,
                      outline: "none", cursor: "pointer",
                    }}
                  >
                    <option value="" style={{ color: theme === "dark" ? "#000" : "#111" }}>Goleador *</option>
                    {squad.map(p => (
                      <option key={p.id} value={p.name} style={{ color: theme === "dark" ? "#000" : "#111" }}>{p.name} ({p.position})</option>
                    ))}
                  </select>

                  <select
                    value={g.assist}
                    onChange={e => updateGoal(idx, "assist", e.target.value)}
                    style={{
                      flex: 1, minWidth: "70px", padding: "5px 8px", borderRadius: "6px",
                      border: `1px solid ${c.borderAcc}`,
                      background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                      color: c.text, fontSize: "0.7rem", fontFamily: DS.fonts.body,
                      outline: "none", cursor: "pointer",
                    }}
                  >
                    <option value="" style={{ color: theme === "dark" ? "#000" : "#111" }}>Asist. (opcional)</option>
                    {squad.map(p => (
                      <option key={p.id} value={p.name} style={{ color: theme === "dark" ? "#000" : "#111" }}>{p.name} ({p.position})</option>
                    ))}
                  </select>

                  <input
                    type="text" placeholder="Min"
                    value={g.minute} onChange={e => updateGoal(idx, "minute", e.target.value)}
                    style={{
                      width: "40px", padding: "5px 4px", borderRadius: "6px",
                      textAlign: "center",
                      border: `1px solid ${c.borderAcc}`,
                      background: theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                      color: c.text, fontSize: "0.7rem", fontFamily: DS.fonts.mono,
                      outline: "none",
                    }}
                  />

                  <button
                    onClick={() => updateGoal(idx, "ownGoal", !g.ownGoal)}
                    aria-label={g.ownGoal ? "Quitar en contra" : "Marcar como en contra"}
                    style={{
                      padding: "4px 6px", borderRadius: "6px", border: "none",
                      background: g.ownGoal
                        ? "rgba(245,158,11,0.25)"
                        : "rgba(255,255,255,0.06)",
                      color: g.ownGoal ? "#F59E0B" : c.textMuted,
                      cursor: "pointer", fontFamily: DS.fonts.mono, fontSize: "0.6rem",
                      fontWeight: 700, lineHeight: 1,
                    }}
                  >EC</button>

                  <button
                    onClick={() => removeGoal(idx)}
                    aria-label="Eliminar gol"
                    style={{
                      background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                      borderRadius: "6px", padding: "4px 8px", cursor: "pointer",
                      color: "#EF4444", fontSize: "0.65rem", fontFamily: DS.fonts.body,
                      fontWeight: 600,
                    }}
                  >X</button>
                </div>
              );
            })}
          </div>

          {totalScore === 0 && goals.length === 0 && (
            <div style={{
              fontFamily: DS.fonts.body, fontSize: "0.65rem", color: c.textMuted,
              textAlign: "center", padding: "8px",
            }}>Ingresá un resultado para agregar los goles</div>
          )}
        </div>

        {/* Validation hint */}
        {goals.length > 0 && !allScorersFilled && (
          <div style={{
            fontFamily: DS.fonts.body, fontSize: "0.6rem", color: "#EF4444",
            textAlign: "center", marginBottom: "10px",
          }}>Completá todos los goleadores (*) para guardar</div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            style={{
              padding: "8px 18px", borderRadius: "8px", border: `1px solid ${c.border}`,
              background: "transparent", color: c.textMuted, cursor: "pointer",
              fontFamily: DS.fonts.body, fontSize: "0.75rem", fontWeight: 600,
            }}
          >Cancelar</button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            style={{
              padding: "8px 24px", borderRadius: "8px", border: "none",
              background: canSave
                ? `linear-gradient(135deg, ${c.primary}, ${c.accent})`
                : "rgba(255,255,255,0.08)",
              color: "#fff", cursor: canSave ? "pointer" : "not-allowed",
              fontFamily: DS.fonts.body, fontSize: "0.75rem", fontWeight: 600,
            }}
          >Guardar</button>
        </div>
      </div>
    </div>
  );
}

function MatchCard({ match, onUpdateResult, theme, c, hideDate }) {
  const [showModal, setShowModal] = useState(false);
  const isPlayed = match.status === "played" && match.homeScore != null;

  const handleSave = (matchId, updatedMatch) => {
    onUpdateResult(matchId, updatedMatch);
  };

  return (
    <>
      <div
        style={{
          background: theme === "dark" ? "rgba(13,13,26,0.7)" : "rgba(255,255,255,0.8)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          border: `1px solid ${isPlayed ? "rgba(16,185,129,0.3)" : c.border}`,
          borderRadius: "16px",
          padding: "14px 18px",
          boxShadow: isPlayed ? "0 0 20px rgba(16,185,129,0.1)" : "0 4px 24px rgba(0,0,0,0.2)",
          opacity: isPlayed ? 0.85 : 1,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            fontFamily: DS.fonts.mono, fontSize: "0.6rem", fontWeight: 700,
            color: c.accent, opacity: 0.6, minWidth: "18px",
          }}>{match.groupId}</div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: 1, minWidth: "120px" }}>
            <TeamFlag flagCode={match.homeFlagCode} flag={match.homeFlag} size={24} />
            <span style={{
              fontFamily: DS.fonts.body, fontSize: "0.8rem", fontWeight: 600,
              color: c.text, textAlign: "right", flex: 1,
            }}>{match.homeTeam}</span>
          </div>

          {isPlayed ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <div style={{
                padding: "3px 20px", borderRadius: "8px",
                background: "rgba(16,185,129,0.1)",
                border: "1px solid rgba(16,185,129,0.3)",
                fontFamily: DS.fonts.mono, fontSize: "1rem", fontWeight: 700,
                color: c.success, textAlign: "center", width: "100%", boxSizing: "border-box",
              }}>
                {match.homeScore} - {match.awayScore}
              </div>
              <button
                onClick={() => setShowModal(true)}
                style={{
                  padding: "3px 20px", borderRadius: "8px", border: "none",
                  background: `linear-gradient(135deg, ${c.primary}, ${c.accent})`,
                  color: "#fff", cursor: "pointer", width: "100%", boxSizing: "border-box",
                  fontFamily: DS.fonts.body, fontSize: "0.6rem", fontWeight: 600,
                }}
              >Editar</button>
            </div>
          ) : (
            <button
              onClick={() => setShowModal(true)}
              style={{
                padding: "5px 14px", borderRadius: "8px", border: "none",
                background: `linear-gradient(135deg, ${c.primary}, ${c.accent})`,
                color: "#fff", cursor: "pointer",
                fontFamily: DS.fonts.body, fontSize: "0.7rem", fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >Cargar resultado</button>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: 1, minWidth: "120px" }}>
            <span style={{
              fontFamily: DS.fonts.body, fontSize: "0.8rem", fontWeight: 600,
              color: c.text, flex: 1,
            }}>{match.awayTeam}</span>
            <TeamFlag flagCode={match.awayFlagCode} flag={match.awayFlag} size={24} />
          </div>
        </div>

        {!isPlayed && (
          <div style={{ marginTop: "6px", display: "flex", gap: "10px", alignItems: "center" }}>
            <span style={{
              fontFamily: DS.fonts.body, fontSize: "0.6rem", color: c.textMuted,
            }}>{hideDate ? `⏰ ${match.time}` : `📅 ${match.date} · ${match.time}`}</span>
          </div>
        )}

        {isPlayed && match.goals && match.goals.length > 0 && (
          <div style={{
            marginTop: "8px", display: "grid",
            gridTemplateColumns: "1fr auto 1fr", gap: "8px",
          }}>
            <div style={{
              display: "flex", flexDirection: "column", gap: "3px",
              alignItems: "flex-start",
            }}>
              {match.goals.filter(g => (g.team === "home" && !g.ownGoal) || (g.team === "away" && g.ownGoal)).map((g, i) => (
                <span key={i} style={{
                  fontFamily: DS.fonts.body, fontSize: "0.6rem",
                  color: g.ownGoal ? "#F59E0B" : c.textMuted, padding: "2px 8px",
                  borderRadius: "4px",
                  background: theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                }}>
                  {g.scorer}{g.ownGoal ? " (EC)" : ""}{g.minute ? ` ${g.minute}'` : ""}
                </span>
              ))}
            </div>
            <div /> {/* spacer for score column */}
            <div style={{
              display: "flex", flexDirection: "column", gap: "3px",
              alignItems: "flex-end",
            }}>
              {match.goals.filter(g => (g.team === "away" && !g.ownGoal) || (g.team === "home" && g.ownGoal)).map((g, i) => (
                <span key={i} style={{
                  fontFamily: DS.fonts.body, fontSize: "0.6rem",
                  color: g.ownGoal ? "#F59E0B" : c.textMuted, padding: "2px 8px",
                  borderRadius: "4px",
                  background: theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                }}>
                  {g.minute ? `${g.minute}' ` : ""}{g.scorer}{g.ownGoal ? " (EC)" : ""}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <ResultModal
          match={match}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
          theme={theme}
          c={c}
        />
      )}
    </>
  );
}

function ConfirmModal({ message, submessage, onConfirm, onCancel, theme, c }) {
  return (
    <div
      onClick={onCancel}
      style={{
        position: "fixed", inset: 0, zIndex: 3000,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: theme === "dark" ? "rgba(13,13,26,0.95)" : "#fff",
          border: `1px solid ${c.border}`,
          borderRadius: "20px", maxWidth: "400px", width: "100%",
          padding: "28px 24px", boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          textAlign: "center",
          maxHeight: "80vh", overflowY: "auto",
        }}
      >
        <div style={{
          fontFamily: DS.fonts.display, fontSize: "1rem", fontWeight: 700,
          color: c.text, marginBottom: "8px",
        }}>{message}</div>
        {submessage && (
          <div style={{
            fontFamily: DS.fonts.body, fontSize: "0.75rem",
            color: c.textMuted, marginBottom: "20px", lineHeight: 1.5,
          }}>{submessage}</div>
        )}
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={onCancel}
            style={{
              padding: "8px 24px", borderRadius: "10px", border: `1px solid ${c.borderAcc}`,
              background: "transparent", color: c.text, fontFamily: DS.fonts.body,
              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
            }}
          >Cancelar</button>
          <button
            onClick={onConfirm}
            style={{
              padding: "8px 24px", borderRadius: "10px", border: "none",
              background: "linear-gradient(135deg, #EF4444, #DC2626)",
              color: "#fff", fontFamily: DS.fonts.body,
              fontSize: "0.75rem", fontWeight: 700, cursor: "pointer",
            }}
          >Aceptar</button>
        </div>
      </div>
    </div>
  );
}

function rand(n) {
  return Math.floor(Math.random() * (n + 1));
}

function pickRandom(arr) {
  return arr[rand(arr.length - 1)];
}

function genScore() {
  const w = Math.random();
  if (w < 0.3) return 0;
  if (w < 0.65) return 1;
  if (w < 0.85) return 2;
  if (w < 0.95) return 3;
  return 4;
}

export default function MatchCenter({ theme, results, onUpdateResult }) {
  const c = DS.colors[theme];
  const [activeGroup, setActiveGroup] = useState("ALL");
  const groupIds = ["ALL", ...GROUPS.map(g => g.id)];
  const [confirmAction, setConfirmAction] = useState(null);

  const handleSimulate = () => {
    const allResults = {};
    for (const m of MATCHES) {
      const homeScore = genScore();
      const awayScore = genScore();
      const goals = [];
      const homeSquad = SQUADS[m.homeTeam] || [];
      const awaySquad = SQUADS[m.awayTeam] || [];
      for (let i = 0; i < homeScore; i++) {
        const scorer = pickRandom(homeSquad);
        const others = homeSquad.filter(p => p.name !== scorer?.name);
        const hasAssist = Math.random() < 0.6;
        goals.push({
          team: "home", scorer: scorer?.name || "Jugador",
          assist: hasAssist ? (pickRandom(others)?.name || "") : "",
          minute: String(rand(90)), ownGoal: false,
        });
      }
      for (let i = 0; i < awayScore; i++) {
        const scorer = pickRandom(awaySquad);
        const others = awaySquad.filter(p => p.name !== scorer?.name);
        const hasAssist = Math.random() < 0.6;
        goals.push({
          team: "away", scorer: scorer?.name || "Jugador",
          assist: hasAssist ? (pickRandom(others)?.name || "") : "",
          minute: String(rand(90)), ownGoal: false,
        });
      }
      allResults[m.id] = { ...m, homeScore, awayScore, status: "played", goals };
    }

    // Compute bracket and simulate knockout
    const groups = calculatePositionsFromMatches(GROUPS, allResults);
    const bracket = buildKnockoutBracket(groups);
    if (bracket) {
      const roundKeys = ["r32", "r16", "qf", "sf"];
      const temp = JSON.parse(JSON.stringify(bracket));
      for (const rk of roundKeys) {
        const scores = simulateKnockoutRound(temp[rk]);
        scores.forEach((s, i) => {
          let penalties;
          if (s.homeScore === s.awayScore) {
            do {
              penalties = { home: 3 + rand(3), away: 3 + rand(3) };
            } while (penalties.home === penalties.away);
          }
          const data = { homeScore: s.homeScore, awayScore: s.awayScore, round: rk, index: i };
          if (penalties) data.penalties = penalties;
          allResults[`ko-${rk}-${i}`] = data;
          const match = temp[rk][i];
          if (s.homeScore > s.awayScore) {
            match.winner = match.home;
            match.loser = match.away;
          } else if (s.awayScore > s.homeScore) {
            match.winner = match.away;
            match.loser = match.home;
          } else if (penalties) {
            match.winner = penalties.home > penalties.away ? match.home : match.away;
            match.loser = penalties.home > penalties.away ? match.away : match.home;
          }
        });
        // Advance winners to next round
        const nextKey = rk === "sf" ? "final" : roundKeys[roundKeys.indexOf(rk) + 1];
        const nextRound = nextKey === "final" ? [temp.final] : temp[nextKey];
        temp[rk].forEach((m, i) => {
          if (!m.winner) return;
          if (nextKey === "final") {
            if (!nextRound[0].home) nextRound[0].home = m.winner;
            else nextRound[0].away = m.winner;
          } else {
            const ni = Math.floor(i / 2);
            if (i % 2 === 0) nextRound[ni].home = m.winner;
            else nextRound[ni].away = m.winner;
          }
        });
      }
      // Final
      const fs = simulateKnockoutRound([temp.final])[0];
      const fData = { homeScore: fs.homeScore, awayScore: fs.awayScore, round: "final", index: 0 };
      if (fs.homeScore === fs.awayScore) {
        do { fData.penalties = { home: 3 + rand(3), away: 3 + rand(3) }; } while (fData.penalties.home === fData.penalties.away);
      }
      allResults["ko-final-0"] = fData;
      const finalWinner = fs.homeScore > fs.awayScore ? temp.final.home
        : (fs.awayScore > fs.homeScore ? temp.final.away
        : (fData.penalties.home > fData.penalties.away ? temp.final.home : temp.final.away));
      const finalLoser = finalWinner === temp.final.home ? temp.final.away : temp.final.home;
      // Third place: losers of semis
      const thirdHome = temp.sf[0]?.loser || finalLoser;
      const thirdAway = temp.sf[1]?.loser || finalWinner;
      temp.third = { home: thirdHome, away: thirdAway };
      const ts = simulateKnockoutRound([temp.third])[0];
      const tData = { homeScore: ts.homeScore, awayScore: ts.awayScore, round: "third", index: 0 };
      if (ts.homeScore === ts.awayScore) {
        do { tData.penalties = { home: 3 + rand(3), away: 3 + rand(3) }; } while (tData.penalties.home === tData.penalties.away);
      }
      allResults["ko-third-0"] = tData;
    }

    for (const [id, data] of Object.entries(allResults)) {
      onUpdateResult(id, data);
    }
    setConfirmAction(null);
  };

  const handleReset = () => {
    for (const m of MATCHES) {
      if (results[m.id]?.status === "played") {
        onUpdateResult(m.id, { ...m, homeScore: undefined, awayScore: undefined, status: undefined, goals: undefined });
      }
    }
    for (const key of Object.keys(results)) {
      if (key.startsWith("ko-")) {
        onUpdateResult(key, undefined);
      }
    }
    setConfirmAction(null);
  };

  const renderList = useMemo(() => {
    const filtered = activeGroup === "ALL"
      ? MATCHES
      : MATCHES.filter(m => m.groupId === activeGroup);

    const sorted = [...filtered].sort(compareChrono);
    const merged = sorted.map(m => ({ ...m, ...results[m.id] }));

    if (activeGroup !== "ALL") return { type: "flat", matches: merged };

    const byDate = new Map();
    for (const m of merged) {
      const list = byDate.get(m.date);
      if (list) list.push(m);
      else byDate.set(m.date, [m]);
    }
    const days = Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, matches]) => ({ date, matches }));

    return { type: "grouped", days };
  }, [activeGroup, results]);

  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <div style={{
        display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "20px", overflowX: "auto",
      }}>
        {groupIds.map(gid => (
          <button
            key={gid}
            onClick={() => setActiveGroup(gid)}
            style={{
              padding: "6px 14px", borderRadius: "8px", border: "none",
              background: activeGroup === gid
                ? `linear-gradient(135deg, ${c.primary}, ${c.accent})`
                : (theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
              color: activeGroup === gid ? "#fff" : c.textMuted,
              fontFamily: DS.fonts.mono, fontSize: "0.7rem", fontWeight: 700,
              cursor: "pointer", whiteSpace: "nowrap",
              letterSpacing: "0.05em",
            }}
          >{gid === "ALL" ? "TODOS" : `Grupo ${gid}`}</button>
        ))}
      </div>

      <div style={{
        display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap",
      }}>
        <button
          onClick={() => setConfirmAction("simulate")}
          style={{
            padding: "8px 16px", borderRadius: "10px", border: "none",
            background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
            color: "#fff", fontFamily: DS.fonts.body, fontSize: "0.7rem",
            fontWeight: 700, cursor: "pointer", letterSpacing: "0.03em",
          }}
        >Simular todo el Mundial</button>
        <button
          onClick={() => setConfirmAction("reset")}
          style={{
            padding: "8px 16px", borderRadius: "10px", border: "none",
            background: "linear-gradient(135deg, #EF4444, #DC2626)",
            color: "#fff", fontFamily: DS.fonts.body, fontSize: "0.7rem",
            fontWeight: 700, cursor: "pointer", letterSpacing: "0.03em",
          }}
        >Reiniciar todo</button>
      </div>

      {renderList.type === "grouped" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {renderList.days.map(day => (
            <div key={day.date}>
              <div style={{
                display: "flex", alignItems: "center", gap: "12px",
                marginBottom: "10px",
              }}>
                <div style={{
                  fontFamily: DS.fonts.display, fontSize: "0.75rem", fontWeight: 700,
                  color: c.primary, letterSpacing: "0.05em", whiteSpace: "nowrap",
                  textTransform: "capitalize",
                }}>{formatDateLabel(day.date)}</div>
                <div style={{
                  flex: 1, height: "1px",
                  background: `linear-gradient(90deg, ${c.primary}40, transparent)`,
                }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {day.matches.map(m => (
                  <MatchCard
                    key={m.id}
                    match={m}
                    onUpdateResult={onUpdateResult}
                    theme={theme}
                    c={c}
                    hideDate
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {renderList.matches.map(m => (
            <MatchCard
              key={m.id}
              match={m}
              onUpdateResult={onUpdateResult}
              theme={theme}
              c={c}
            />
          ))}
        </div>
      )}

      {confirmAction === "simulate" && (
        <ConfirmModal
          message="Simular todo el Mundial"
          submessage="Se van a generar resultados aleatorios para todos los partidos. Los resultados existentes se sobrescribirán. ¿Estás seguro?"
          onConfirm={handleSimulate}
          onCancel={() => setConfirmAction(null)}
          theme={theme} c={c}
        />
      )}
      {confirmAction === "reset" && (
        <ConfirmModal
          message="Reiniciar todos los resultados"
          submessage="Se van a eliminar todos los resultados cargados. Esta acción no se puede deshacer. ¿Estás seguro?"
          onConfirm={handleReset}
          onCancel={() => setConfirmAction(null)}
          theme={theme} c={c}
        />
      )}
    </div>
  );
}
