import { getQualifiedTeams, getBestThirdPlaced, sortTeamsByStandings } from "./posiciones.js";

const ROUND_KEYS = ["r32", "r16", "qf", "sf"];
const ROUND_LABELS = ["16avos de Final", "8avos de Final", "Cuartos de Final", "Semifinales"];

export { ROUND_KEYS, ROUND_LABELS };

export function buildKnockoutBracket(groups) {
  const winners = groups.flatMap(g => getQualifiedTeams(g, 1).map(t => ({ ...t, group: g.id, rank: 1 })));
  const runnersUp = groups.flatMap(g => {
    const sorted = sortTeamsByStandings(g.teams);
    return sorted.slice(1, 2).map(t => ({ ...t, group: g.id, rank: 2 }));
  });
  const thirdPlaced = getBestThirdPlaced(groups, 8).map(t => ({ ...t, rank: 3 }));

  const ranked = [
    ...winners.sort(sortByPerformance),
    ...runnersUp.sort(sortByPerformance),
    ...thirdPlaced.sort(sortByPerformance),
  ];

  if (ranked.length < 32) return null;

  const r32 = [];
  for (let i = 0; i < 16; i++) {
    r32.push({ home: ranked[i], away: ranked[31 - i], score: null });
  }
  return { r32, r16: emptySlots(8), qf: emptySlots(4), sf: emptySlots(2), final: { home: null, away: null, score: null }, third: { home: null, away: null, score: null } };
}

function sortByPerformance(a, b) {
  if (b.pts !== a.pts) return b.pts - a.pts;
  if (b.gd !== a.gd) return b.gd - a.gd;
  if (b.gf !== a.gf) return b.gf - a.gf;
  return a.name.localeCompare(b.name);
}

function emptySlots(n) {
  return Array.from({ length: n }, () => ({ home: null, away: null, score: null }));
}

export function applyStoredScores(bracket, results) {
  const br = JSON.parse(JSON.stringify(bracket));

  for (const rk of ROUND_KEYS) {
    const matches = br[rk];
    for (let i = 0; i < matches.length; i++) {
      const stored = results[`ko-${rk}-${i}`];
      if (!stored || stored.homeScore == null) continue;
      matches[i].score = [stored.homeScore, stored.awayScore];
      advanceFromMatch(br, rk, i, stored.homeScore, stored.awayScore);
    }
  }

  // Final
  const fs = results["ko-final-0"];
  if (fs && fs.homeScore != null) {
    br.final.score = [fs.homeScore, fs.awayScore];
    const winner = fs.homeScore > fs.awayScore ? br.final.home : (fs.awayScore > fs.homeScore ? br.final.away : null);
    const loser = fs.homeScore > fs.awayScore ? br.final.away : (fs.awayScore > fs.homeScore ? br.final.home : null);
    br.final.winner = winner;
    if (loser && !br.third.home) br.third.home = loser;
  }

  // Third place — losers of semifinals
  if (!br.third.home) {
    for (const sfMatch of br.sf) {
      if (sfMatch.loser && !br.third.home) br.third.home = sfMatch.loser;
      else if (sfMatch.loser) br.third.away = sfMatch.loser;
    }
  }
  if (!br.third.away && br.sf[1]?.loser) br.third.away = br.sf[1].loser;

  const ts = results["ko-third-0"];
  if (ts && ts.homeScore != null) {
    br.third.score = [ts.homeScore, ts.awayScore];
  }

  return br;
}

function advanceFromMatch(bracket, roundKey, matchIdx, homeScore, awayScore) {
  const nextKey = getNextKey(roundKey);
  if (!nextKey) return;

  const match = bracket[roundKey][matchIdx];
  const winner = homeScore > awayScore ? match.home : (awayScore > homeScore ? match.away : null);
  const loser = homeScore > awayScore ? match.away : (awayScore > homeScore ? match.home : null);
  match.winner = winner;
  match.loser = loser;
  if (!winner) return;

  if (nextKey === "final") {
    bracket.final.home = bracket.final.home || winner;
    bracket.final.away = bracket.final.home && bracket.final.home !== winner ? winner : bracket.final.away;
  } else {
    const nextIdx = Math.floor(matchIdx / 2);
    if (matchIdx % 2 === 0) bracket[nextKey][nextIdx].home = winner;
    else bracket[nextKey][nextIdx].away = winner;
  }
}

function getNextKey(key) {
  const idx = ROUND_KEYS.indexOf(key);
  if (idx === -1 || idx >= ROUND_KEYS.length - 1) return "final";
  return ROUND_KEYS[idx + 1];
}

export function simulateKnockoutRound(matches) {
  return matches.map(() => {
    const homeScore = genKOScore();
    const awayScore = genKOScore();
    return { homeScore, awayScore };
  });
}

function genKOScore() {
  const w = Math.random();
  if (w < 0.25) return 0;
  if (w < 0.55) return 1;
  if (w < 0.8) return 2;
  if (w < 0.93) return 3;
  return 4;
}
