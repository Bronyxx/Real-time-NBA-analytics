// Explicitly opt-in sample slate for local development without Kafka or an API key.
export function sample(date, base) {
  const offset = (Date.parse(date) - Date.parse(base)) / 86400000;
  return [
    ["LAL", "BOS", 102, 108, "4th Qtr"],
    ["GSW", "PHX", 87, 82, "3rd Qtr"],
    ["NYK", "MIA", 112, 106, "Final"],
    ["DEN", "DAL", 118, 121, "Final"],
    ["MIL", "PHI", 0, 0, "8:00 PM ET"],
    ["OKC", "MIN", 0, 0, "9:30 PM ET"],
  ].map(([awayTeam, homeTeam, awayScore, homeScore, status], i) => ({
    id: i,
    date,
    awayTeam,
    homeTeam,
    awayScore: offset < 0 ? 100 + i : awayScore,
    homeScore: offset < 0 ? 112 - i : homeScore,
    isLive: offset === 0 && i < 2,
    status: offset < 0 ? "Final" : offset > 0 ? "8:00 PM ET" : status,
  }));
}
