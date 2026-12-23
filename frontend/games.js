// NBA logo identifiers use the same 161061 prefix.
export const teams = {
  ATL: [2737, "Atlanta Hawks"],
  BOS: [2738, "Boston Celtics"],
  BKN: [2751, "Brooklyn Nets"],
  CHA: [2766, "Charlotte Hornets"],
  CHI: [2741, "Chicago Bulls"],
  CLE: [2739, "Cleveland Cavaliers"],
  DAL: [2742, "Dallas Mavericks"],
  DEN: [2743, "Denver Nuggets"],
  DET: [2765, "Detroit Pistons"],
  GSW: [2744, "Golden State Warriors"],
  HOU: [2745, "Houston Rockets"],
  IND: [2754, "Indiana Pacers"],
  LAC: [2746, "LA Clippers"],
  LAL: [2747, "Los Angeles Lakers"],
  MEM: [2763, "Memphis Grizzlies"],
  MIA: [2748, "Miami Heat"],
  MIL: [2749, "Milwaukee Bucks"],
  MIN: [2750, "Minnesota Timberwolves"],
  NOP: [2740, "New Orleans Pelicans"],
  NYK: [2752, "New York Knicks"],
  OKC: [2760, "Oklahoma City Thunder"],
  ORL: [2753, "Orlando Magic"],
  PHI: [2755, "Philadelphia 76ers"],
  PHX: [2756, "Phoenix Suns"],
  POR: [2757, "Portland Trail Blazers"],
  SAC: [2758, "Sacramento Kings"],
  SAS: [2759, "San Antonio Spurs"],
  TOR: [2761, "Toronto Raptors"],
  UTA: [2762, "Utah Jazz"],
  WAS: [2764, "Washington Wizards"],
};
export const name = (code) => teams[code]?.[1] || code;
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/New_York" }).format(
    new Date(),
  );
export function shift(date, offset) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function format(date, opts) {
  return new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    ...opts,
  });
}
export function phase(g) {
  if (/^final/i.test(g.status)) return "Final";
  if (/postponed|cancel|suspend|delay/i.test(g.status)) return "Other";
  return g.isLive ? "Live" : "Upcoming";
}
export function label(g) {
  if (phase(g) === "Live") return "Live · " + g.status;
  if (
    /^\d{4}-\d\d-\d\dT/.test(g.status) &&
    Number.isFinite(Date.parse(g.status))
  )
    return (
      new Date(g.status).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
      }) + " ET"
    );
  return g.status || "TBD";
}
export async function getGames(date, signal) {
  // A full day fits in one page, including preseason games.
  const response = await fetch(
    "/api/users/players/games?" + new URLSearchParams({ date, limit: 100 }),
    { signal, cache: "no-store" },
  );
  if (response.status === 429)
    throw Error("Too many requests. Please try again later.");
  if (!response.ok) throw Error("Could not reach the games service.");
  const { data } = await response.json();
  if (!Array.isArray(data)) throw Error("Unexpected games response.");
  return data;
}
