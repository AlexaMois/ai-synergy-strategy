import catalog from "./commercialCatalog.json";

export const licenseCadence = "Лицензия рассчитывается отдельно за каждого агента.";
export const licenseException = "Для Нейроаналитика рыночных цен условия эксплуатации рассчитываются индивидуально.";
export const licenseBoundaries = "Новые функции, изменения бизнес-процессов, адаптация сторонних интеграций и работы с инфраструктурой клиента рассчитываются отдельно.";
export const operatingTerms = "Объём технического обслуживания, сроки реакции и восстановления, параметры резервирования и лимиты обслуживания согласуются в договоре.";

const moneyNumber = (amount: number) => amount.toLocaleString("ru-RU");
export const licensePriceSummary = catalog.licenses.map(plan => moneyNumber(plan.price)).join(", ");
export const hermesPrice = (offer: typeof catalog.hermes[number]) =>
  offer.price === null
    ? "Индивидуальный расчёт по модульной смете"
    : (offer.fixed ? "" : "от ") + moneyNumber(offer.price) + " ₽";
export const hermesPriceSummary = catalog.hermes.map(offer => offer.name + " " + hermesPrice(offer)).join(", ");
