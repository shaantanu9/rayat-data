// Rebuild village.json (every signed-in player's public card) from players/**/*.json. Run by the Action on each push.
// The memorial can grow to thousands: village.json carries only the newest NEWEST (the named stones at the ghat) and the
// count; memorial.json carries everyone (the server pages and searches it: GET /api/memorial).
// Only public fields are copied; a broken file is skipped and named in the log, never fatal.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : f.endsWith('.json') && files.push(p); } };
walk('players');
const followers = [], memorial = [];
for (const f of files) {
  try {
    const r = JSON.parse(readFileSync(f, 'utf8'));
    if (r.schema !== 'village.player/1' || !r.login || !r.plot) continue;
    if (r.state === 'gone') {             // unfollowed: on the memorial wall, not in the village
      if (r.forgotten) continue;          // asked to be removed (owner: Remove from memorial)
      memorial.push({ handle: r.login.toLowerCase(), login: r.login, id: r.id, joined: r.joined, goneAt: r.goneAt ?? null, plot: r.plot, job: r.job,
        costume: r.costume ?? null, peak: r.peak ?? null, lives: r.lives ?? 0, pic: !!r.pic && !r.picHidden, net: r.net ?? 'ig' });
      continue;
    }
    followers.push({ handle: r.login.toLowerCase(), login: r.login, id: r.id, joined: r.joined, plot: r.plot, job: r.job, rank: r.rank,
      houseLevel: r.houseLevel, costume: r.costume ?? null, streak: r.streak ?? 0, best: r.best ?? 0, wonDays: r.wonDays ?? 0,
      points: r.points ?? 0, lastDay: r.lastDay ?? null, net: r.net ?? 'ig', gh: true, lives: r.lives ?? 0, pic: !!r.pic && !r.picHidden,
      ...(r.verified === false ? { verified: false } : {}) });   // joined, not yet confirmed on Instagram
  } catch (e) { console.log(`skipped ${f}: ${e.message}`); }
}
followers.sort((a, b) => (a.plot.n ?? 0) - (b.plot.n ?? 0));
memorial.sort((a, b) => String(b.goneAt).localeCompare(String(a.goneAt)));
const NEWEST = 24, updated = new Date().toISOString();
const out = { schema: 'village.index/1', updated, count: followers.length, followers, memorialCount: memorial.length, memorial: memorial.slice(0, NEWEST) };
writeFileSync('village.json', JSON.stringify(out) + '\n');
writeFileSync('memorial.json', JSON.stringify({ schema: 'village.memorial/1', updated, count: memorial.length, items: memorial }) + '\n');
console.log(`village.json: ${followers.length} players, ${memorial.length} on the memorial`);
