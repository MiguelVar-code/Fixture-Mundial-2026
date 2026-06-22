import { GROUPS } from "./equipos.js";

// Official FIFA 2026 group stage schedule - all times in ET
// Match pairings per group: MD1 [1v2, 3v4], MD2 [4v2, 1v3], MD3 [4v1, 2v3]
const OFFICIAL = [
  // Group A - MD1: Jun 11
  [0, 0, 1, "2026-06-11", "15:00"],
  [0, 2, 3, "2026-06-11", "22:00"],
  // Group A - MD2: Jun 18
  [0, 3, 1, "2026-06-18", "12:00"],
  [0, 0, 2, "2026-06-18", "21:00"],
  // Group A - MD3: Jun 24
  [0, 3, 0, "2026-06-24", "21:00"],
  [0, 1, 2, "2026-06-24", "21:00"],

  // Group B - MD1: Jun 12-13
  [1, 0, 1, "2026-06-12", "15:00"],
  [1, 2, 3, "2026-06-13", "15:00"],
  // Group B - MD2: Jun 18
  [1, 3, 1, "2026-06-18", "15:00"],
  [1, 0, 2, "2026-06-18", "18:00"],
  // Group B - MD3: Jun 24
  [1, 3, 0, "2026-06-24", "15:00"],
  [1, 1, 2, "2026-06-24", "15:00"],

  // Group C - MD1: Jun 13
  [2, 0, 1, "2026-06-13", "18:00"],
  [2, 2, 3, "2026-06-13", "21:00"],
  // Group C - MD2: Jun 19
  [2, 3, 1, "2026-06-19", "18:00"],
  [2, 0, 2, "2026-06-19", "21:00"],
  // Group C - MD3: Jun 24
  [2, 3, 0, "2026-06-24", "18:00"],
  [2, 1, 2, "2026-06-24", "18:00"],

  // Group D - MD1: Jun 12-13
  [3, 0, 1, "2026-06-12", "21:00"],
  [3, 2, 3, "2026-06-13", "00:00"],
  // Group D - MD2: Jun 19
  [3, 3, 1, "2026-06-19", "00:00"],
  [3, 0, 2, "2026-06-19", "15:00"],
  // Group D - MD3: Jun 25
  [3, 3, 0, "2026-06-25", "22:00"],
  [3, 1, 2, "2026-06-25", "22:00"],

  // Group E - MD1: Jun 14
  [4, 0, 1, "2026-06-14", "13:00"],
  [4, 2, 3, "2026-06-14", "19:00"],
  // Group E - MD2: Jun 20
  [4, 3, 1, "2026-06-20", "22:00"],
  [4, 0, 2, "2026-06-20", "16:00"],
  // Group E - MD3: Jun 25
  [4, 3, 0, "2026-06-25", "16:00"],
  [4, 1, 2, "2026-06-25", "16:00"],

  // Group F - MD1: Jun 14
  [5, 0, 1, "2026-06-14", "16:00"],
  [5, 2, 3, "2026-06-14", "22:00"],
  // Group F - MD2: Jun 20-21
  [5, 0, 2, "2026-06-20", "13:00"],
  [5, 3, 1, "2026-06-21", "00:00"],
  // Group F - MD3: Jun 25
  [5, 3, 0, "2026-06-25", "19:00"],
  [5, 1, 2, "2026-06-25", "19:00"],

  // Group G - MD1: Jun 15
  [6, 0, 1, "2026-06-15", "15:00"],
  [6, 2, 3, "2026-06-15", "21:00"],
  // Group G - MD2: Jun 21
  [6, 0, 2, "2026-06-21", "15:00"],
  [6, 3, 1, "2026-06-21", "21:00"],
  // Group G - MD3: Jun 26
  [6, 3, 0, "2026-06-26", "23:00"],
  [6, 1, 2, "2026-06-26", "23:00"],

  // Group H - MD1: Jun 15
  [7, 0, 1, "2026-06-15", "12:00"],
  [7, 2, 3, "2026-06-15", "18:00"],
  // Group H - MD2: Jun 21
  [7, 0, 2, "2026-06-21", "12:00"],
  [7, 3, 1, "2026-06-21", "18:00"],
  // Group H - MD3: Jun 26
  [7, 3, 0, "2026-06-26", "20:00"],
  [7, 1, 2, "2026-06-26", "20:00"],

  // Group I - MD1: Jun 16
  [8, 0, 1, "2026-06-16", "15:00"],
  [8, 2, 3, "2026-06-16", "18:00"],
  // Group I - MD2: Jun 22
  [8, 3, 1, "2026-06-22", "20:00"],
  [8, 0, 2, "2026-06-22", "17:00"],
  // Group I - MD3: Jun 26
  [8, 3, 0, "2026-06-26", "15:00"],
  [8, 1, 2, "2026-06-26", "15:00"],

  // Group J - MD1: Jun 16-17
  [9, 0, 1, "2026-06-16", "21:00"],
  [9, 2, 3, "2026-06-17", "00:00"],
  // Group J - MD2: Jun 22
  [9, 3, 1, "2026-06-22", "23:00"],
  [9, 0, 2, "2026-06-22", "13:00"],
  // Group J - MD3: Jun 27
  [9, 3, 0, "2026-06-27", "22:00"],
  [9, 1, 2, "2026-06-27", "22:00"],

  // Group K - MD1: Jun 17
  [10, 0, 1, "2026-06-17", "13:00"],
  [10, 2, 3, "2026-06-17", "22:00"],
  // Group K - MD2: Jun 23
  [10, 3, 1, "2026-06-23", "22:00"],
  [10, 0, 2, "2026-06-23", "13:00"],
  // Group K - MD3: Jun 27
  [10, 3, 0, "2026-06-27", "19:30"],
  [10, 1, 2, "2026-06-27", "19:30"],

  // Group L - MD1: Jun 17
  [11, 0, 1, "2026-06-17", "16:00"],
  [11, 2, 3, "2026-06-17", "19:00"],
  // Group L - MD2: Jun 23
  [11, 3, 1, "2026-06-23", "19:00"],
  [11, 0, 2, "2026-06-23", "16:00"],
  // Group L - MD3: Jun 27
  [11, 3, 0, "2026-06-27", "17:00"],
  [11, 1, 2, "2026-06-27", "17:00"],
];

const STADIUM_POOL = [
  "Estadio Azteca", "Estadio BBVA", "Estadio Akron",
  "SoFi Stadium", "Mercedes-Benz Stadium", "AT&T Stadium",
  "NRG Stadium", "Arrowhead Stadium", "Levi's Stadium",
  "MetLife Stadium", "Lincoln Financial Field", "Gillette Stadium",
  "Hard Rock Stadium", "BC Place", "Estadio GNP Seguros"
];

export function buildGroupFixtures() {
  const fixtures = [];
  for (let i = 0; i < OFFICIAL.length; i++) {
    const [g, home, away, date, time] = OFFICIAL[i];
    const group = GROUPS[g];
    const ht = group.teams[home];
    const at = group.teams[away];
    const matchday = [0, 0, 1, 1, 2, 2][i % 6] + 1;
    fixtures.push({
      id: `match-${String(i + 1).padStart(3, "0")}`,
      groupId: group.id,
      group: group.id,
      matchday,
      home: ht.name,
      away: at.name,
      homeTeam: ht.name,
      awayTeam: at.name,
      homeFlagCode: ht.flagCode,
      awayFlagCode: at.flagCode,
      homeFlag: ht.flag,
      awayFlag: at.flag,
      homeIdx: home,
      awayIdx: away,
      date,
      time,
      stadium: STADIUM_POOL[i % STADIUM_POOL.length],
      played: false,
      homeScore: null,
      awayScore: null,
    });
  }
  return fixtures;
}

export const MATCHES = buildGroupFixtures();

export const hostNations = [
  { flag: "🇺🇸", country: "Estados Unidos", stadiums: 11, cities: "Atlanta, Boston, Dallas, Houston, Kansas City, Los Ángeles, Miami, Nueva York/New Jersey, Filadelfia, San Francisco, Seattle" },
  { flag: "🇲🇽", country: "México", stadiums: 3, cities: "Ciudad de México, Guadalajara, Monterrey" },
  { flag: "🇨🇦", country: "Canadá", stadiums: 2, cities: "Vancouver, Toronto" },
];

export const tournamentFormat = [
  { icon: "🌍", phase: "Fase de Grupos", desc: "48 selecciones divididas en 12 grupos de 4. Cada equipo juega 3 partidos. Los 2 mejores de cada grupo avanzan." },
  { icon: "⚡", phase: "Ronda de 32", desc: "24 clasificados de grupos + 8 mejores terceros. Eliminación directa." },
  { icon: "🎯", phase: "Octavos de Final", desc: "16 equipos restantes en eliminatorias directas." },
  { icon: "🏆", phase: "Fase Final", desc: "Cuartos, Semifinales y Gran Final. Un partido, el ganador avanza." },
];

export const STADIUMS = [
  { name: "Estadio Azteca", city: "Ciudad de México", capacity: "87,523", matches: 7, flag: "🇲🇽" },
  { name: "Estadio BBVA", city: "Guadalupe/Monterrey", capacity: "53,500", matches: 6, flag: "🇲🇽" },
  { name: "Estadio Akron", city: "Guadalajara", capacity: "49,850", matches: 6, flag: "🇲🇽" },
  { name: "SoFi Stadium", city: "Los Ángeles", capacity: "70,240", matches: 8, flag: "🇺🇸" },
  { name: "MetLife Stadium", city: "East Rutherford/NY", capacity: "82,500", matches: 8, flag: "🇺🇸" },
  { name: "AT&T Stadium", city: "Dallas", capacity: "80,000", matches: 8, flag: "🇺🇸" },
  { name: "Mercedes-Benz Stadium", city: "Atlanta", capacity: "71,000", matches: 7, flag: "🇺🇸" },
  { name: "NRG Stadium", city: "Houston", capacity: "72,220", matches: 6, flag: "🇺🇸" },
  { name: "Arrowhead Stadium", city: "Kansas City", capacity: "76,416", matches: 6, flag: "🇺🇸" },
  { name: "Levi's Stadium", city: "San Francisco", capacity: "68,500", matches: 6, flag: "🇺🇸" },
  { name: "Lincoln Financial Field", city: "Filadelfia", capacity: "69,176", matches: 6, flag: "🇺🇸" },
  { name: "Gillette Stadium", city: "Boston", capacity: "65,878", matches: 6, flag: "🇺🇸" },
  { name: "Hard Rock Stadium", city: "Miami", capacity: "64,767", matches: 6, flag: "🇺🇸" },
  { name: "BC Place", city: "Vancouver", capacity: "54,500", matches: 6, flag: "🇨🇦" },
  { name: "Estadio GNP Seguros", city: "Monterrey", capacity: "48,000", matches: 5, flag: "🇲🇽" },
];

export const KNOCKOUT_BRACKET = {
  qf: [
    { home: "1° Grupo A", away: "2° Grupo B", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo C", away: "2° Grupo D", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo E", away: "2° Grupo F", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo G", away: "2° Grupo H", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo B", away: "2° Grupo A", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo D", away: "2° Grupo C", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo F", away: "2° Grupo E", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "1° Grupo H", away: "2° Grupo G", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
  ],
  sf: [
    { home: "", away: "", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "", away: "", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "", away: "", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
    { home: "", away: "", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
  ],
  final: { home: "", away: "", homeFlagCode: "", awayFlagCode: "", homeFlag: "🏆", awayFlag: "🏆" },
};
