export {};
// Runs the three alert checks (MetService, NEMA, roads) on the local server once.
// Start the local server first: npm run dev:server   Then: npm run alerts:local
const CRONS = ['0,15,30,45 * * * *', '1,16,31,46 * * * *', '2,17,32,47 * * * *'];
const base = process.env.SERVER ?? 'http://localhost:8787';
for (const c of CRONS) {
  const r = await fetch(`${base}/__scheduled?cron=${encodeURIComponent(c)}`);
  console.log(`${c.padEnd(20)} → ${r.status}`);
}
const a = (await (await fetch(`${base}/api/alerts`)).json()) as { alerts: { kind: string; title: string }[] };
console.log(`${a.alerts.length} alerts stored:`);
for (const x of a.alerts.slice(0, 15)) console.log(`  [${x.kind}] ${x.title}`);
