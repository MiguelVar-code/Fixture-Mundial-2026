import { useState, useEffect } from "react";
import { SQUADS } from "../data/squads.js";
import { DS } from "../main.jsx";

const THE_SPORTS_DB = "https://www.thesportsdb.com/api/v1/json/3";
const playerCache = new Map();
const teamBadgeCache = new Map();
const teamSquadCache = new Map();

const NAT_MAP = {
  Alemania: "German", Argentina: "Argentinian", Argelia: "Algerian", Australia: "Australian",
  Austria: "Austrian", Bélgica: "Belgian", "Bosnia y Herzegovina": "Bosnian",
  Brasil: "Brazilian", "Cabo Verde": "Cape Verdean", Canadá: "Canadian",
  Colombia: "Colombian", "Corea del Sur": "South Korean", "Costa de Marfil": "Ivorian",
  Croacia: "Croatian", Curazao: "Curaçaoan", Ecuador: "Ecuadorian", Egipto: "Egyptian",
  Escocia: "Scottish", España: "Spanish", "Estados Unidos": "American",
  Francia: "French", Ghana: "Ghanaian", Haití: "Haitian", Inglaterra: "English",
  Irak: "Iraqi", Irán: "Iranian", Japón: "Japanese", Jordania: "Jordanian",
  Marruecos: "Moroccan", México: "Mexican", Noruega: "Norwegian",
  "Nueva Zelanda": "New Zealander", "Países Bajos": "Dutch", Panamá: "Panamanian",
  Paraguay: "Paraguayan", Portugal: "Portuguese", Qatar: "Qatari", "RD Congo": "Congolese",
  "República Checa": "Czech", Senegal: "Senegalese", Sudáfrica: "South African",
  Suecia: "Swedish", Suiza: "Swiss", Túnez: "Tunisian", Turquía: "Turkish",
  Uruguay: "Uruguayan", Uzbekistán: "Uzbek",
};

function getAvatarUrl(name) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=128`;
}

function calcAge(dateStr) {
  if (!dateStr) return null;
  const bd = new Date(dateStr);
  if (isNaN(bd)) return null;
  const diff = Date.now() - bd.getTime();
  return Math.floor(diff / 31557600000);
}

function normalizeUrl(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `https:${url}`;
}

function fuzzyMatch(name, apiName) {
  const a = name.toLowerCase().trim();
  const b = apiName.toLowerCase().trim();
  if (a === b) return true;
  if (a.includes(b) || b.includes(a)) return true;
  const aWords = a.split(/\s+/);
  const bWords = b.split(/\s+/);
  const common = aWords.filter(w => w.length > 2 && bWords.includes(w));
  return common.length >= Math.min(aWords.length, bWords.length);
}

async function fetchTeamSquad(teamName) {
  if (teamSquadCache.has(teamName)) return teamSquadCache.get(teamName);
  const squad = new Map();
  const tried = new Set();

  try {
    const searchNames = [teamName, `${teamName} national team`, `${teamName} football`];
    for (const q of searchNames) {
      if (tried.has(q)) continue;
      tried.add(q);
      const res = await fetch(`${THE_SPORTS_DB}/searchteams.php?t=${encodeURIComponent(q)}`);
      const data = await res.json();
      const teams = data?.teams || [];
      const nat = teams.find(t =>
        t?.strSport === "Soccer" && (
          t?.strLeague === "International" ||
          /uefa|conmebol|concacaf|afc|caf|ofc|world cup/i.test(t?.strLeague || "") ||
          t?.strTeam === teamName
        )
      ) || teams.find(t => t?.strSport === "Soccer");
      if (nat?.idTeam) {
        const pRes = await fetch(`${THE_SPORTS_DB}/lookup_all_players.php?idTeam=${nat.idTeam}`);
        const pData = await pRes.json();
        const players = pData?.player || [];
        for (const p of players) {
          if (!p?.strPlayer) continue;
          const apiName = p.strPlayer.trim().toLowerCase();
          squad.set(apiName, {
            photo: normalizeUrl(p.strThumb || p.strCutout || p.strPNG),
            club: p.strTeam || null,
            birthDate: p.dateBorn || null,
          });
          if (p.strTeam2) {
            squad.set(`${apiName}|alt`, {
              photo: normalizeUrl(p.strThumb || p.strCutout || p.strPNG),
              club: p.strTeam2 || null,
              birthDate: p.dateBorn || null,
            });
          }
        }
        if (squad.size > 0) break;
      }
    }
  } catch {}

  teamSquadCache.set(teamName, squad);
  return squad;
}

async function fetchPlayerDetails(name, expectedTeam) {
  const cacheKey = `${name}|${expectedTeam}`;
  if (playerCache.has(cacheKey)) return playerCache.get(cacheKey);
  const details = { photo: null, club: null, birthDate: null };
  try {
    const res = await fetch(`${THE_SPORTS_DB}/searchplayers.php?p=${encodeURIComponent(name)}`);
    const data = await res.json();
    const players = data?.player || [];
    const expectedNat = NAT_MAP[expectedTeam]?.toLowerCase() || "";
    let best = null;
    for (const p of players) {
      if (p?.strSport !== "Soccer") continue;
      if (expectedNat && p?.strNationality?.toLowerCase() !== expectedNat) continue;
      best = p;
      break;
    }
    if (!best) best = players.find(p => p?.strSport === "Soccer") || null;
    if (best) {
      const thumb = best?.strThumb || best?.strCutout || best?.strPNG;
      if (thumb) details.photo = thumb.startsWith("http") ? thumb : `https:${thumb}`;
      if (best?.strTeam) details.club = best.strTeam;
      if (best?.dateBorn) details.birthDate = best.dateBorn;
    }
  } catch {}
  playerCache.set(cacheKey, details);
  return details;
}

async function fetchTeamBadge(clubName) {
  if (!clubName) return null;
  if (teamBadgeCache.has(clubName)) return teamBadgeCache.get(clubName);
  try {
    const res = await fetch(`${THE_SPORTS_DB}/searchteams.php?t=${encodeURIComponent(clubName)}`);
    const data = await res.json();
    const badge = data?.teams?.[0]?.strTeamBadge || data?.teams?.[0]?.strBadge;
    if (badge) {
      const url = badge.startsWith("http") ? badge : `https:${badge}`;
      teamBadgeCache.set(clubName, url);
      return url;
    }
  } catch {}
  teamBadgeCache.set(clubName, null);
  return null;
}

function findInSquad(squadData, playerName) {
  if (!squadData || squadData.size === 0) return null;
  const key = playerName.toLowerCase().trim();
  let entry = squadData.get(key);
  if (entry) return entry;
  entry = squadData.get(`${key}|alt`);
  if (entry) return entry;
  for (const [apiName, data] of squadData) {
    if (!apiName.endsWith("|alt") && fuzzyMatch(key, apiName)) return data;
  }
  return null;
}

function PlayerCard({ player, teamName, theme, squadData }) {
  const c = DS.colors[theme];
  const [imgSrc, setImgSrc] = useState(() => getAvatarUrl(player.name));
  const [club, setClub] = useState(null);
  const [age, setAge] = useState(null);
  const [clubBadgeUrl, setClubBadgeUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setClubBadgeUrl(null);

    if (squadData && squadData.size > 0) {
      const entry = findInSquad(squadData, player.name);
      if (entry) {
        if (entry.photo) setImgSrc(entry.photo);
        if (entry.club) setClub(entry.club);
        if (entry.birthDate) setAge(calcAge(entry.birthDate));
        setLoading(false);
        if (entry.club) {
          fetchTeamBadge(entry.club).then(url => {
            if (!cancelled && url) setClubBadgeUrl(url);
          });
        }
        return;
      }
    }

    fetchPlayerDetails(player.name, teamName).then(details => {
      if (cancelled) return;
      setLoading(false);
      if (!details) return;
      if (details.photo) setImgSrc(details.photo);
      if (details.club) setClub(details.club);
      if (details.birthDate) setAge(calcAge(details.birthDate));
      if (details.club) {
        fetchTeamBadge(details.club).then(url => {
          if (!cancelled && url) setClubBadgeUrl(url);
        });
      }
    });

    return () => { cancelled = true; };
  }, [player.name, teamName, squadData]);

  const initials = club ? club.split(" ").map(w => w[0]).join("").slice(0, 2) : "";
  const fallbackBadgeUrl = initials
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=random&size=32&format=svg`
    : null;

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
        margin: "0 auto 6px", overflow: "hidden",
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
        fontFamily: DS.fonts.body, fontSize: "0.75rem", fontWeight: 600,
        color: c.text, marginBottom: "4px", lineHeight: 1.2,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>{player.name}</div>
      <div style={{
        display: "inline-block", padding: "2px 8px", borderRadius: "6px",
        fontFamily: DS.fonts.mono, fontSize: "0.55rem", fontWeight: 700,
        background: `${positionColors[player.position]}20`,
        color: positionColors[player.position],
        border: `1px solid ${positionColors[player.position]}40`,
        marginBottom: "6px",
      }}>{positionLabels[player.position] || player.position}</div>

      {loading && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: "3px",
          marginBottom: "3px",
        }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", border: `2px solid ${c.border}`, borderTopColor: c.primary, animation: "spin 0.6s linear infinite" }} />
        </div>
      )}
      {!loading && (club || age != null) && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
          marginBottom: "3px",
        }}>
          {clubBadgeUrl && (
            <img src={clubBadgeUrl} alt="" style={{ width: 14, height: 14, borderRadius: "50%", objectFit: "contain" }} />
          )}
          {fallbackBadgeUrl && !clubBadgeUrl && (
            <img src={fallbackBadgeUrl} alt="" style={{ width: 14, height: 14, borderRadius: "50%" }} />
          )}
          <span style={{
            fontFamily: DS.fonts.body, fontSize: "0.55rem",
            color: c.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{club || "—"}</span>
        </div>
      )}
      {!loading && age == null && !club && (
        <div style={{ height: "14px" }} />
      )}
      <div style={{
        fontFamily: DS.fonts.mono, fontSize: "0.55rem",
        color: c.textDim,
      }}>{age != null ? `${age} años` : "—"}</div>
    </div>
  );
}

export default function TeamModal({ team, onClose, theme }) {
  const c = DS.colors[theme];
  const squad = SQUADS[team.name] || [];
  const [selectedPos, setSelectedPos] = useState("ALL");
  const [teamSquadMap, setTeamSquadMap] = useState(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    setTeamSquadMap(null);
    fetchTeamSquad(team.name).then(map => {
      setTeamSquadMap(map);
    });
  }, [team.name]);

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
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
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
            <PlayerCard key={player.id} player={player} teamName={team.name} theme={theme} squadData={teamSquadMap} />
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
