// This week's ranks (ranks.json), built for free by the same Action that builds village.json.
//   crafts   the top 10 of each craft by points earned this week (points now − points at the week's first save)
//   fort     the village's fort work: pieces made this week by everyone, and all pieces ever
// The server keeps `week: { wk, pts0, pieces0 }` in each player file (server/engage.js); a player whose last save was in
// an older week has earned nothing this week. Only public fields leave this file (no coins).
// The week starts on Monday, India time (the same rule as server/engage.js weekOf; a test checks they agree).
export const dayKey = (t) => new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10);
export function weekOf(t) {
  const dow = (new Date(t + 5.5 * 3600e3).getUTCDay() + 6) % 7;
  return dayKey(t - dow * 864e5);
}
const TOP = 10;

/** records: player files (alive, with a plot). → the ranks.json object */
export function buildRanks(records, now = Date.now()) {
  const wk = weekOf(now), crafts = {};
  let weekPieces = 0, allPieces = 0, workers = 0;
  for (const r of records) {
    const thisWeek = r.week?.wk === wk;
    const pts = thisWeek ? Math.max(0, (r.points ?? 0) - (r.week.pts0 ?? 0)) : 0;
    const pcs = thisWeek ? Math.max(0, (r.pieces ?? 0) - (r.week.pieces0 ?? 0)) : 0;
    allPieces += r.pieces ?? 0; weekPieces += pcs; if (pcs > 0) workers++;
    if (pts <= 0 || !r.job) continue;
    (crafts[r.job] ??= []).push({ handle: r.login.toLowerCase(), login: r.login, pts, pieces: pcs, rank: r.rank ?? 0, houseLevel: r.houseLevel ?? 0, net: r.net ?? 'ig' });
  }
  for (const job of Object.keys(crafts)) crafts[job] = crafts[job].sort((a, b) => b.pts - a.pts || a.handle.localeCompare(b.handle)).slice(0, TOP);
  return { schema: 'village.ranks/1', updated: new Date(now).toISOString(), week: wk, crafts, fort: { week: weekPieces, total: allPieces, workers } };
}
