import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = process.argv[2] ?? 'artifacts/site-pr';
const exceptions = JSON.parse(await readFile('tests/editorial-exceptions.json', 'utf8'));
const files = (await readdir(output)).filter(name => name.endsWith('.pdf')).sort();
assert(files.length > 0, 'Ожидаются контрольные PDF самопроверки');
const findings = [];
for (const name of files) {
  const text = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', join(output, name), '-'], { encoding: 'utf8' });
  for (const line of new Set(text.split(/\r?\n/u).map(part => part.replace(/\s+/gu, ' ').trim()))) {
    if (!/(?<![\p{L}\p{N}])не(?![\p{L}\p{N}])|—|[A-Za-z]/iu.test(line)) continue;
    if (exceptions.some(item => item.page === '/start' && item.field === 'PDF' && item.text === line && item.approvedBy && item.approvedOn)) continue;
    findings.push({ file: name, text: line });
  }
}
await writeFile(join(output, 'editorial-pdf-report.json'), JSON.stringify({ files, findings }, null, 2) + '\n');
console.log(`Проверено PDF: ${files.length}. Замечаний: ${findings.length}.`);
if (process.env.EDITORIAL_REPORT_ONLY !== '1') assert.equal(findings.length, 0, 'Публичный PDF требует редактуры или утверждённого исключения');
