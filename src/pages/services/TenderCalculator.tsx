import { useState, type ReactNode } from "react";
import { tenderCaseCounts } from "@/data/tenderCase";
import { tenderDuration, tenderReviewMinutes, tenderWorkdays } from "@/data/tenderCommercial";

const fields = [
  { key: "count", label: "Количество закупок для проверки", max: 1_000_000, step: 1 },
  { key: "minutes", label: "Время первичной проверки одной закупки, мин", max: 1440, step: "any" },
] as const;

export default function TenderCalculator({ action }: { action: ReactNode }) {
  const [values, setValues] = useState({ count: String(tenderCaseCounts.checked), minutes: "3" });
  const valid = fields.every(({ key, max, step }) => {
    const input = Number(values[key]);
    return values[key] !== "" && Number.isFinite(input) && input >= 0 && input <= max
      && (step !== 1 || Number.isInteger(input));
  });
  const minutes = valid ? tenderReviewMinutes(Number(values.count), Number(values.minutes)) : null;

  return (
    <div className="nt-calculator" aria-labelledby="nt-calc-title">
      <div className="nt-calc-inputs">
        <h3 id="nt-calc-title">Рассчитайте время на свой объём закупок</h3>
        {fields.map(({ key, label, max, step }) => (
          <label key={key}>{label}
            <input type="number" name={key} min={0} max={max} step={step} value={values[key]}
              onChange={event => setValues(previous => ({ ...previous, [key]: event.target.value }))} />
          </label>
        ))}
      </div>
      <div className="nt-calc-result">
        <div aria-live="polite" aria-atomic="true">
          {minutes === null ? <p>Укажите целое количество закупок от 0 до 1 000 000 и время от 0 до 1 440 минут.</p> : (
            <dl>
              <div><dt>Ручная работа</dt><dd data-result="minutes" className="bt-display-number">{tenderDuration(minutes)}</dd></div>
              <div><dt>Рабочий день по 8 часов</dt><dd data-result="days" className="bt-display-number">{tenderWorkdays(minutes)}</dd></div>
            </dl>
          )}
        </div>
        <p className="nt-note">Расчёт показывает потенциальные затраты времени на первичный просмотр закупок.</p>
        <div className="nt-actions">{action}</div>
      </div>
    </div>
  );
}
