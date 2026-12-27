import catalog from "../src/data/seoRoutes.json" with { type: "json" };

const host = new URL(catalog.origin).hostname;
const commercial = new Set(Object.keys(catalog.pages).filter(path =>
  /^\/(start|services|pricing|products|mini-agents|ai-agents|expert|neurostylist|cases)(\/|$)/.test(path)));
// ISO 3166-1 alpha-2. Служебные коды Cloudflare (включая XX и T1) идут отдельно.
const countries = new Set(`AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ
EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ
LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ
UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/));

function metrics(rows) {
  const result = { visits: 0, pageViews: 0, estimatedSample: 0 };
  for (const { count, sum, avg } of rows) {
    if (![count, sum.visits, avg.sampleInterval].every(Number.isFinite) ||
        avg.sampleInterval < 1 || sum.visits < 0 || count < sum.visits)
      throw Error("Неполные показатели Cloudflare");
    result.visits += sum.visits;
    result.pageViews += count;
    result.estimatedSample += count / avg.sampleInterval;
  }
  return result;
}

function breakdown(rows, label) {
  const groups = new Map();
  for (const row of rows) {
    const key = label(row.dimensions);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return Array.from(groups, ([name, group]) => ({ name, ...metrics(group) }))
    .sort((a, b) => b.visits - a.visits || b.pageViews - a.pageViews);
}

export function summarize(day, { hours, countries: geo, sources, pages }, leads) {
  if (![hours, geo, sources, pages].every(Array.isArray))
    throw Error("Неполная выгрузка Cloudflare");
  if (hours.length > 24 || geo.length >= 300 || sources.length >= 1000 || pages.length >= 1000)
    throw Error("Достигнут предел групп Cloudflare");
  if ((hours.length === 0) !== (geo.length === 0))
    throw Error("Расхождение итогов Cloudflare");
  const total = metrics(hours);
  const report = { day, host, collected: new Date(), ...total, hours, geography: {} };
  for (const region of ["RU", "foreign", "unknown"]) {
    const rows = geo.filter(row => {
      const code = row.dimensions.countryName;
      return region === (code === "RU" ? "RU" : countries.has(code) ? "foreign" : "unknown");
    });
    report.geography[region] = { ...metrics(rows), confirmed: null };
  }
  const ru = report.geography.RU;
  for (const [rows, expected] of [[geo, total], [sources, ru], [pages, ru]]) {
    const actual = metrics(rows);
    if (actual.visits !== expected.visits || actual.pageViews !== expected.pageViews)
      throw Error("Расхождение итогов Cloudflare");
  }
  ru.sources = breakdown(sources, ({ refererHost }) => {
    if (!refererHost) return "Без источника";
    return /^[a-z0-9.-]+$/i.test(refererHost) ? refererHost.toLowerCase() : "Прочие";
  });
  ru.commercial = breakdown(pages, ({ requestPath }) => requestPath.split(/[?#]/)[0].replace(/\/+$/, ""))
    .filter(row => commercial.has(row.name));
  report.intervals = geo.map(row => ({ country: row.dimensions.countryName, interval: row.avg.sampleInterval }));
  ru.conversionPercent = null;
  if (leads) {
    if (leads.day !== day || leads.host !== host || leads.timezone !== "UTC" || leads.complete !== true)
      throw Error("Несопоставимый период или сайт заявок");
    for (const [key, group] of Object.entries(report.geography)) {
      const value = leads.confirmed[key];
      if (!Number.isSafeInteger(value) || value < 0) throw Error("Проверьте заявки");
      group.confirmed = value;
    }
    if (ru.visits && leads.sameGeography === true)
      ru.conversionPercent = 100 * ru.confirmed / ru.visits;
  }
  return report;
}

export function markdown({ day, geography: { RU, foreign, unknown } }) {
  const summary = (title, group) => [
    "## " + title,
    "Визиты и просмотры по оценке Cloudflare: " + group.visits + " и " + group.pageViews,
    "Оценка размера выборки: " + group.estimatedSample.toFixed(1),
    "Подтверждённые заявки по данным учёта: " + (group.confirmed ?? "нет данных"),
  ].join("\n\n");
  const table = (title, rows) => [
    "### " + title, "", "| Название | Визиты (оценка) | Просмотры (оценка) |", "|---|---:|---:|",
    ...rows.map(row => `| ${row.name} | ${row.visits} | ${row.pageViews} |`),
  ].join("\n");
  return ["# " + day + " UTC", summary("Россия", RU),
    "Оценка заявок на 100 визитов: " + (RU.conversionPercent?.toFixed(2) ?? "нет данных"),
    table("Источники переходов", RU.sources), table("Коммерческие страницы", RU.commercial),
    summary("Зарубежные страны", foreign), summary("География неизвестна", unknown)].join("\n\n");
}
