export function sortTeamsByStandings(teams) {
  return [...teams].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.name.localeCompare(b.name);
  });
}

export function getGroupStandings(groups) {
  return groups.map(group => ({
    ...group,
    teams: sortTeamsByStandings(group.teams),
  }));
}

export function getQualifiedTeams(group, numSpots = 2) {
  const sorted = sortTeamsByStandings(group.teams);
  return sorted.slice(0, numSpots);
}

export function getBestThirdPlaced(groups, numSpots = 8) {
  const thirdPlaced = groups.map(group => {
    const sorted = sortTeamsByStandings(group.teams);
    return { ...sorted[2], groupId: group.id };
  });
  return thirdPlaced
    .sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return a.name.localeCompare(b.name);
    })
    .slice(0, numSpots);
}

export function getTeamFlag(name, groups) {
  for (const g of groups) {
    const found = g.teams.find(t => t.name === name);
    if (found) return found.flag;
  }
  return "";
}

export function calculatePositionsFromMatches(groups, results) {
  const updated = groups.map(group => {
    const teamMap = {};
    for (const t of group.teams) {
      teamMap[t.name] = { ...t, pts: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0 };
    }
    const groupMatches = Object.values(results).filter(
      m => m.groupId === group.id && m.homeScore != null && m.awayScore != null
    );
    for (const m of groupMatches) {
      const h = Number(m.homeScore);
      const a = Number(m.awayScore);
      const home = teamMap[m.homeTeam];
      const away = teamMap[m.awayTeam];
      if (!home || !away) continue;
      home.gf += h;
      home.ga += a;
      away.gf += a;
      away.ga += h;
      if (h > a) {
        home.pts += 3;
        home.w += 1;
        away.l += 1;
      } else if (h < a) {
        away.pts += 3;
        away.w += 1;
        home.l += 1;
      } else {
        home.pts += 1;
        home.d += 1;
        away.pts += 1;
        away.d += 1;
      }
    }
    for (const t of Object.values(teamMap)) {
      t.gd = t.gf - t.ga;
    }
    return { ...group, teams: sortTeamsByStandings(Object.values(teamMap)) };
  });
  return updated;
}

export function getMatchesForGroup(matches, groupId) {
  return matches.filter(m => m.groupId === groupId);
}
