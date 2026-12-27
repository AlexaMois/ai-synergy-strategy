import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.chdir(await mkdtemp(join(tmpdir(), "traffic-")));
process.env.CF_ACCOUNT_ID = "fixture";
process.env.CF_API_TOKEN = "fixture";
process.argv[2] = "2026-01-31";
global.fetch = async (_, options) => {
  const { variables } = JSON.parse(options.body);
  assert.equal(variables.end, "2026-02-01T00:00:00.000Z");
  const hours = [{ count: 40, sum: { visits: 12 }, avg: { sampleInterval: 2 } }];
  return Response.json({ data: { viewer: { accounts: [{ rumPageloadEventsAdaptiveGroups: hours }] } } });
};
await import("../scripts/cloudflare-daily.mjs");
const report = JSON.parse(await readFile("traffic/2026-01-31.json", "utf8"));
assert.deepEqual([report.pageViews, report.visits, report.estimatedSample], [40, 12, 20]);
await assert.rejects(import("../scripts/cloudflare-daily.mjs?retry"), { code: "EEXIST" });
global.fetch = async () => Response.json({ errors: [{ message: "denied" }] });
await assert.rejects(import("../scripts/cloudflare-daily.mjs?error"), /denied/);
