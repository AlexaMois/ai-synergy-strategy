import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { summarize } from "../scripts/traffic-report.mjs";

process.chdir(await mkdtemp(join(tmpdir(), "traffic-")));
process.env.CF_ACCOUNT_ID = "fixture";
process.env.CF_API_TOKEN = "fixture";
process.argv[2] = "2026-01-31";
global.fetch = async (_, options) => {
  const { variables } = JSON.parse(options.body);
  assert.equal(variables.end, "2026-02-01T00:00:00.000Z");
  assert.equal(options.body.match(/countryName: /g).length, 2);
  assert.equal(options.body.match(/bot: 0/g).length, 4);
  assert.equal(options.body.match(/siteTag:/g).length, 4);
  return Response.json({ data: { viewer: { accounts: [fixture] } } });
};
const row = (dimensions, count, visits) => ({ dimensions, count, sum: { visits }, avg: { sampleInterval: 2 } });
const fixture = {
  hours: [row({ datetimeHour: "2026-01-31T12:00:00Z" }, 40, 12)],
  countries: [row({ countryName: "RU" }, 24, 8), row({ countryName: "KZ" }, 10, 3),
    row({ countryName: "XX" }, 4, 1), row({ countryName: null }, 2, 0)],
  sources: [row({ refererHost: "ya.ru" }, 18, 6), row({ refererHost: "" }, 6, 2)],
  pages: [row({ requestPath: "/pricing/?private" }, 20, 7), row({ requestPath: "/faq" }, 4, 1)],
};
await import("../scripts/cloudflare-daily.mjs");
const report = JSON.parse(await readFile("traffic/2026-01-31.json", "utf8"));
assert.deepEqual([report.pageViews, report.visits, report.estimatedSample], [40, 12, 20]);
const { RU, foreign, unknown } = report.geography;
assert.deepEqual([RU.visits, foreign.visits, unknown.visits], [8, 3, 1]);
assert.deepEqual([RU.pageViews, foreign.pageViews, unknown.pageViews], [24, 10, 6]);
assert.deepEqual([RU.sources[0].name, RU.commercial.length, RU.commercial[0].name], ["ya.ru", 1, "/pricing"]);
assert.equal(RU.confirmed, null);
const leads = { day: report.day, timezone: "UTC", host: report.host, complete: true,
  confirmed: { RU: 2, foreign: 0, unknown: 4 } };
const result = input => summarize(report.day, fixture, input).geography.RU.conversionPercent;
assert.equal(result(leads), null);
assert.equal(result({ ...leads, sameGeography: true }), 25);
assert.throws(() => result({ ...leads, day: "2026-01-30" }), /Несопоставимый/);
assert.throws(() => summarize(report.day, { ...fixture, sources: [] }), /Расхождение/);
assert.throws(() => summarize(report.day, { ...fixture, pages: Array(1000) }), /предел/);
const empty = { hours: [], countries: [], sources: [], pages: [] };
const zero = summarize(report.day, empty, null);
assert.deepEqual([zero.visits, zero.pageViews, zero.estimatedSample], [0, 0, 0]);
for (const region of Object.values(zero.geography)) assert.deepEqual([region.visits, region.pageViews], [0, 0]);
assert.equal(zero.geography.RU.conversionPercent, null);
assert.throws(() => summarize(report.day, { ...empty, countries: fixture.countries }), /Расхождение/);
assert.throws(() => summarize(report.day, { ...empty, sources: undefined }), /Неполная/);
await assert.rejects(import("../scripts/cloudflare-daily.mjs?retry"), { code: "EEXIST" });
global.fetch = async () => Response.json({ errors: [{ message: "denied" }] });
await assert.rejects(import("../scripts/cloudflare-daily.mjs?error"), /denied/);
