import { useState } from "react";
import { rubles, tenderEconomics, tenderPlans } from "@/data/tenderCommercial";

const fields = [
  { key: "hourly", label: "Стоимость рабочего часа сотрудника, ₽", max: 1_000_000, step: "any" },
  { key: "exclusions", label: "Исключённых закупок за месяц", max: 1_000_000, step: 1 },
  { key: "minutes", label: "Время просмотра одной закупки, мин", max: 1440, step: "any" },
] as const;

function duration(minutes: number) {
  return `${Math.floor(minutes / 60).toLocaleString("ru-RU")} ч ${minutes % 60} мин`;
}

export default function TenderCalculator() {
  const [values, setValues] = useState({ hourly: "600", exclusions: "500", minutes: "2" });
  const [months, setMonths] = useState<number>(tenderPlans[0].months);
  const plan = tenderPlans.find(item => item.months === months) ?? tenderPlans[0];
  const valid = fields.every(({ key, max, step }) => {
    const input = Number(values[key]);
    return values[key] !== "" && Number.isFinite(input) && input >= 0 && input <= max
      && (step !== 1 || Number.isInteger(input));
  });
  const result = valid ? tenderEconomics(Number(values.hourly), Number(values.exclusions), Number(values.minutes), plan.monthly) : null;

  return (
    <div className="nt-calculator" aria-labelledby="nt-calc-title">
      <div className="nt-calc-inputs">
        <h3 id="nt-calc-title">Рассчитайте потенциальную экономию</h3>
        {fields.map(({ key, label, max, step }) => (
          <label key={key}>{label}
            <input type="number" name={key} min={0} max={max} step={step} value={values[key]}
              onChange={event => setValues(previous => ({ ...previous, [key]: event.target.value }))} />
          </label>
        ))}
        <label>Период подписки
          <select value={months} onChange={event => setMonths(Number(event.target.value))}>
            {tenderPlans.map(item => (
              <option key={item.months} value={item.months}>
                {item.months} {item.months === 3 ? "месяца" : "месяцев"} · {rubles(item.monthly)}/мес.
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="nt-calc-result" aria-live="polite">
        {result ? (
          <dl>
            <div><dt>Высвобожденное время</dt><dd data-result="minutes">{duration(result.minutes)}</dd></div>
            <div><dt>Стоимость этого времени</dt><dd data-result="value">{rubles(result.value)}</dd></div>
            <div><dt>Стоимость подписки за месяц</dt><dd data-result="monthly">{rubles(plan.monthly)}</dd></div>
            <div><dt>Разница</dt><dd data-result="difference" className="bt-display-number">{rubles(result.difference)}/мес.</dd></div>
          </dl>
        ) : <p>Введите значения в пределах полей. Количество закупок укажите целым числом.</p>}
        <p className="nt-note">Расчётная оценка. Фактический финансовый эффект зависит от объёма закупок и дальнейшего использования рабочего времени.</p>
      </div>
    </div>
  );
}
