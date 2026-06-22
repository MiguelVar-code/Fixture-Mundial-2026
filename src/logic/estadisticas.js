export function getTopScorers(players, limit = 5) {
  return [...players]
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists)
    .slice(0, limit);
}

export function getTopAssisters(players, limit = 5) {
  return [...players]
    .sort((a, b) => b.assists - a.assists || b.goals - a.goals)
    .slice(0, limit);
}

export function getPlayersByPosition(players, position) {
  if (position === "ALL") return players;
  return players.filter(p => p.position === position);
}

export function getTeamStats(players, teamName) {
  const teamPlayers = players.filter(p => p.team === teamName);
  return {
    totalGoals: teamPlayers.reduce((sum, p) => sum + p.goals, 0),
    totalAssists: teamPlayers.reduce((sum, p) => sum + p.assists, 0),
    topScorer: teamPlayers.reduce((best, p) => p.goals > (best?.goals || -1) ? p : best, null),
    topRated: teamPlayers.reduce((best, p) => p.rating > (best?.rating || -1) ? p : best, null),
  };
}

export function getAverageRating(players) {
  if (players.length === 0) return 0;
  const total = players.reduce((sum, p) => sum + p.rating, 0);
  return (total / players.length).toFixed(1);
}

export function getGoalContribution(player) {
  return player.goals + player.assists;
}

export function getLeadingStats(players) {
  return {
    mostGoals: players.reduce((max, p) => Math.max(max, p.goals), 0),
    mostAssists: players.reduce((max, p) => Math.max(max, p.assists), 0),
    highestRating: players.reduce((max, p) => Math.max(max, p.rating), 0),
    totalGoals: players.reduce((sum, p) => sum + p.goals, 0),
    totalAssists: players.reduce((sum, p) => sum + p.assists, 0),
  };
}
