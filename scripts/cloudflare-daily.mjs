import { mkdir, writeFile } from "node:fs/promises";

const { CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;
if (!CF_ACCOUNT_ID || !CF_API_TOKEN) throw Error("Требуются CF_ACCOUNT_ID и CF_API_TOKEN");
const day = process.argv[2] || new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const start = day + "T00:00:00Z";
const end = new Date(Date.parse(start) + 86400000).toISOString();
if (new Date(start).toISOString() !== start.replace("Z", ".000Z") || Date.parse(end) > Date.now())
  throw Error("Укажите завершённый день UTC");

const query = `query($account: String!, $start: Time!, $end: Time!) {
  viewer { accounts(filter: {accountTag: $account}) {
    rumPageloadEventsAdaptiveGroups(limit: 24, filter: {
      datetime_geq: $start, datetime_lt: $end, requestHost: "aleksamois.ru"
    }) {
      dimensions { datetimeHour }
      count
      sum { visits }
      avg { sampleInterval }
    }
  }}
}`;
const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
  method: "POST",
  headers: { Authorization: "Bearer " + CF_API_TOKEN, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { account: CF_ACCOUNT_ID, start, end } }),
  signal: AbortSignal.timeout(30000),
});
if (!response.ok) throw Error("Cloudflare HTTP " + response.status);
const { data, errors } = await response.json();
if (errors?.length) throw Error(errors.map(e => e.message).join(", "));
const hours = data.viewer.accounts[0].rumPageloadEventsAdaptiveGroups;
if (!hours.length) throw Error("Пустой ответ Cloudflare");
const report = { day, host: "aleksamois.ru", collected: new Date(), visits: 0, pageViews: 0, estimatedSample: 0, hours };
for (const { count, sum, avg } of hours) {
  if (![count, sum.visits, avg.sampleInterval].every(Number.isFinite) || avg.sampleInterval < 1)
    throw Error("Неполные показатели Cloudflare");
  report.visits += sum.visits;
  report.pageViews += count;
  report.estimatedSample += count / avg.sampleInterval;
}
await mkdir("traffic", { recursive: true });
await writeFile("traffic/" + day + ".json", JSON.stringify(report, null, 2), { flag: "wx" });
