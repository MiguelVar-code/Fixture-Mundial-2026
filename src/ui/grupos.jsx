import { GROUPS } from "../data/equipos.js";
import { calculatePositionsFromMatches } from "../logic/posiciones.js";
import { DS, TeamFlag } from "../main.jsx";

const TABLE_HEADERS = ["#", "Selección", "PJ", "G", "E", "P", "GF", "GC", "GD", "Pts"];

function GroupTable({ group, results, theme, c }) {
  const groupsWithResults = calculatePositionsFromMatches(GROUPS, results);
  const standings = groupsWithResults.find(g => g.id === group.id);
  if (!standings) return null;

  return (
    <div
      style={{
        background: theme === "dark" ? "rgba(13,13,26,0.7)" : "rgba(255,255,255,0.8)",
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        border: `1px solid ${c.border}`,
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
      }}
    >
      <div style={{
        padding: "14px 20px",
        borderBottom: `1px solid ${c.border}`,
        background: "rgba(0,212,255,0.05)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{
          fontFamily: DS.fonts.display, fontWeight: 800, fontSize: "1rem",
          color: c.primary, letterSpacing: "0.05em",
        }}>GRUPO {standings.id}</div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${c.border}` }}>
            {TABLE_HEADERS.map(h => (
              <th key={h} style={{
                padding: "8px 6px", textAlign: h === "Selección" ? "left" : "center",
                fontFamily: DS.fonts.mono, fontSize: "0.6rem", fontWeight: 700,
                color: c.textMuted, letterSpacing: "0.08em", textTransform: "uppercase",
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {standings.teams.map((team, i) => (
            <tr key={team.name} style={{
              borderBottom: `1px solid ${c.border}`,
              background: i < 2 ? "rgba(0,212,255,0.03)" : "transparent",
            }}>
              <td style={{ padding: "10px 6px", textAlign: "center" }}>
                <div style={{
                  fontFamily: DS.fonts.mono, fontSize: "0.72rem",
                  color: i < 2 ? c.success : c.textDim, fontWeight: 700,
                }}>{i + 1}</div>
              </td>
              <td style={{ padding: "10px 6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <TeamFlag flagCode={team.flagCode} flag={team.flag} size={22} />
                  <span style={{
                    fontFamily: DS.fonts.body, fontSize: "0.75rem",
                    color: c.text, fontWeight: i < 2 ? 600 : 400,
                  }}>{team.name}</span>
                </div>
              </td>
              {[team.w + team.d + team.l, team.w, team.d, team.l, team.gf, team.ga, team.gd > 0 ? `+${team.gd}` : team.gd, team.pts].map((val, vi) => (
                <td key={vi} style={{
                  padding: "10px 6px", textAlign: "center",
                  fontFamily: DS.fonts.mono, fontSize: "0.75rem",
                  fontWeight: vi === 7 ? 700 : 400,
                  color: vi === 7 ? c.secondary : (vi === 6 && team.gd > 0 ? c.success : c.textMuted),
                }}>{val}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{
        padding: "8px 14px", display: "flex", gap: "16px",
        borderTop: `1px solid ${c.border}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.success }} />
          <span style={{ fontFamily: DS.fonts.body, fontSize: "0.6rem", color: c.textMuted }}>Clasifica</span>
        </div>
      </div>
    </div>
  );
}

export default function GroupStage({ theme, results }) {
  const c = DS.colors[theme];
  return (
    <div style={{ animation: "fadeInUp 0.6s ease-out" }}>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: "16px", marginTop: "28px",
      }}>
        {GROUPS.map(group => (
          <GroupTable key={group.id} group={group} results={results} theme={theme} c={c} />
        ))}
      </div>
    </div>
  );
}
