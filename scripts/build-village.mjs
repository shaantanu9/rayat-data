// Rebuild village.json (every signed-in player's public card) from players/**/*.json. Run by the Action on each push.
// Only public fields are copied; a broken file is skipped and named in the log, never fatal.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : f.endsWith('.json') && files.push(p); } };
walk('players');
const followers = [];
for (const f of files) {
  try {
    const r = JSON.parse(readFileSync(f, 'utf8'));
    if (r.schema !== 'village.player/1' || !r.login || !r.plot) continue;
    followers.push({ handle: r.login.toLowerCase(), login: r.login, id: r.id, joined: r.joined, plot: r.plot, job: r.job, rank: r.rank,
      houseLevel: r.houseLevel, costume: r.costume ?? null, streak: r.streak ?? 0, best: r.best ?? 0, wonDays: r.wonDays ?? 0,
      points: r.points ?? 0, lastDay: r.lastDay ?? null, gh: true });
  } catch (e) { console.log(`skipped ${f}: ${e.message}`); }
}
followers.sort((a, b) => (a.plot.n ?? 0) - (b.plot.n ?? 0));
const out = { schema: 'village.index/1', updated: new Date().toISOString(), count: followers.length, followers };
writeFileSync('village.json', JSON.stringify(out) + '\n');
console.log(`village.json: ${followers.length} players`);
