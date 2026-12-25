import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve("src/data/seoRoutes.json");
const apply = process.argv.includes("--apply");
const expectedCount = 73;
const updates = {
  "/services/ai-practice": {
    title: {
      from: "Практический курс ИИ в Красноярске, 14–22 декабря 2026 | НейроРешения",
      to: "Практический курс ИИ в Красноярске | НейроРешения",
    },
  },
  "/services/vnedrenie-ii-v-biznes": {
    title: {
      from: "Внедрение ИИ в бизнес в Красноярске и по России | НейроРешения",
      to: "Агентство по внедрению ИИ в бизнес: Красноярск и Россия | НейроРешения",
    },
  },
  "/ai-agents/custom": {
    title: {
      from: "Разработка ИИ-агентов под процессы компании | НейроРешения",
      to: "Разработка ИИ-агентов под ключ для бизнеса | НейроРешения",
    },
  },
  "/products/knowledge-management": {
    title: {
      from: "Корпоративный портал знаний с ИИ: поиск по документам | НейроРешения",
      to: "Корпоративный поиск по документам с ИИ: портал знаний | НейроРешения",
    },
  },
  "/services/digital-tools-program": {
    title: {
      from: "Обучение нейросетям для бизнеса: корпоративная программа | НейроРешения",
      to: "Обучение сотрудников ИИ: корпоративная программа | НейроРешения",
    },
  },
};

const raw = readFileSync(file, "utf8");
const data = JSON.parse(raw);
const pages = data.pages;
if (!pages || typeof pages !== "object") {
  console.error("ABORT: seoRoutes.json has no pages object");
  process.exit(1);
}
const keys = Object.keys(pages);
if (keys.length !== expectedCount) {
  console.error(`ABORT: expected ${expectedCount} routes, found ${keys.length}`);
  process.exit(1);
}
const diff = [];
for (const [route, fields] of Object.entries(updates)) {
  if (!Object.prototype.hasOwnProperty.call(pages, route)) {
    console.error(`ABORT: missing route ${route}`);
    process.exit(1);
  }
  for (const [field, change] of Object.entries(fields)) {
    const current = pages[route][field];
    if (current !== change.from && current !== change.to) {
      console.error(`ABORT: ${route}.${field} is ${JSON.stringify(current)}`);
      process.exit(1);
    }
    if (current !== change.to) {
      pages[route][field] = change.to;
      diff.push(`${route}.${field}`);
    }
  }
}
if (Object.keys(pages).length !== expectedCount) {
  console.error("ABORT: route count changed");
  process.exit(1);
}
const next = JSON.stringify(data, null, 2) + "\n";
console.log(apply ? "APPLY" : "DRY-RUN");
console.log(diff.length ? diff.join("\n") : "NO-CHANGES");
if (apply && diff.length) writeFileSync(file, next);
