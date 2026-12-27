import { mkdir, writeFile, readFile } from "node:fs/promises";
import { summarize, markdown } from "./traffic-report.mjs";
import catalog from "../src/data/seoRoutes.json" with { type: "json" };

const { CF_ACCOUNT_ID, CF_API_TOKEN } = process.env;
if (!CF_ACCOUNT_ID || !CF_API_TOKEN) throw Error("Требуются CF_ACCOUNT_ID и CF_API_TOKEN");
const day = process.argv[2] || new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const start = day + "T00:00:00Z";
const end = new Date(Date.parse(start) + 86400000).toISOString();
if (new Date(start).toISOString() !== start.replace("Z", ".000Z") || Date.parse(end) > Date.now())
  throw Error("Укажите завершённый день UTC");

const group = (dimension, limit, filter = "") => `rumPageloadEventsAdaptiveGroups(limit: ${limit}, filter: {
  datetime_geq: $start, datetime_lt: $end, requestHost: $host, siteTag: "e490c9fe6b3e421bbcc539423494f0fa", bot: 0 ${filter}
}) {
  dimensions { ${dimension} }
  count
  sum { visits }
  avg { sampleInterval }
}`;
const query = `query($account: String!, $start: Time!, $end: Time!, $host: String!) {
  viewer { accounts(filter: {accountTag: $account}) {
    hours: ${group("datetimeHour", 24)}
    countries: ${group("countryName", 300)}
    sources: ${group("refererHost", 1000, 'countryName: "RU"')}
    pages: ${group("requestPath", 1000, 'countryName: "RU"')}
  }}
}`;
const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
  method: "POST",
  headers: { Authorization: "Bearer " + CF_API_TOKEN, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { account: CF_ACCOUNT_ID, host: new URL(catalog.origin).hostname, start, end } }),
  signal: AbortSignal.timeout(30000),
});
if (!response.ok) throw Error("Cloudflare HTTP " + response.status);
const { data, errors } = await response.json();
if (errors?.length) throw Error(errors.map(e => e.message).join(", "));
const leads = process.argv[3] ? JSON.parse(await readFile(process.argv[3], "utf8")) : null;
const accounts = data?.viewer?.accounts;
if (!Array.isArray(accounts) || accounts.length !== 1) throw Error("Не получен аккаунт Cloudflare");
const report = summarize(day, accounts[0], leads);
await mkdir("traffic", { recursive: true });
await writeFile("traffic/" + day + ".json", JSON.stringify(report, null, 2), { flag: "wx" });
await writeFile("traffic/" + day + ".md", markdown(report), { flag: "wx" });
