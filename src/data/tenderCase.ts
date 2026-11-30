const countNumber = new Intl.NumberFormat("ru-RU");
const percentNumber = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const priceNumber = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export const tenderCasePath = "/cases/neurotenderolog";
export const tenderProductPath = "/services/neurotenderolog/";
export const tenderCasePeriod = "20–27 ноября 2026 года";
export const tenderCaseTitle = "Как «НейроРешения» автоматизировали поиск закупок для собственного бизнеса";
export const tenderCaseSummary = "Как «НейроРешения» передали ИИ первичный поиск и отбор закупок и проверяют решения по пятничному Excel-реестру.";

export const tenderCaseCounts = { checked: 350, excluded: 341, selected: 6, pending: 3 } as const;
export const tenderCaseProfiles = [
  { title: "ИИ-консалтинг", checked: 323, selected: 4 },
  { title: "ИИ-разработка", checked: 27, selected: 2 },
] as const;

export const tenderCaseCount = (value: number) => countNumber.format(value);
export const tenderCasePercent = (value: number) => percentNumber.format(value / tenderCaseCounts.checked * 100) + "%";
export const tenderCasePrice = (kopecks: number) => priceNumber.format(kopecks / 100).replace(/,00(?=\s)/, "");

export const tenderCaseStatuses = [
  { name: "Вне заданных критериев", value: tenderCaseCounts.excluded, tone: "excluded" },
  { name: "Подходит", value: tenderCaseCounts.selected, tone: "selected" },
  { name: "Требует решения", value: tenderCaseCounts.pending, tone: "pending" },
] as const;

export const tenderExclusionExamples = [
  ["Поставка оборудования для работы с ИИ", "Профиль охватывает консалтинг, а закупка предусматривает поставку оборудования."],
  ["Цифровая турбина для спирометрии", "Предмет относится к медицинскому оборудованию."],
  ["Модернизация цифрового модуля управления государственными программами", "Предмет относится к технической разработке, а профиль охватывает консалтинг."],
] as const;

export const tenderCaseExamples = [
  { subject: "Внедрение голосового ассистента на базе ИИ", kopecks: 367_320_660 },
  { subject: "Сопровождение и модификация системы электронного документооборота", kopecks: 319_234_000 },
  { subject: "Обучение применению ИИ в государственном управлении", kopecks: 288_000_000 },
  { subject: "Обучение руководителей и офисных специалистов нейросетям и ИИ", kopecks: 37_831_998 },
  { subject: "Консалтинг по аудиту бизнес-процессов и применению ИИ", kopecks: null },
  { subject: "Обучение внедрению ИИ в организации", kopecks: null },
] as const;

export const tenderCaseOpportunityValue = tenderCaseExamples.reduce((sum, item) => sum + (item.kopecks ?? 0), 0);

export const tenderCaseResultText =
  `${tenderCaseCount(tenderCaseCounts.checked)} проверено · ${tenderCasePercent(tenderCaseCounts.excluded)} исключено · ${tenderCaseCount(tenderCaseCounts.selected)} подходящих`;

export const tenderCaseEvidence = [
  {
    title: "Карточка закупки за 130 000 ₽",
    file: "tender-card", kind: "Реконструкция интерфейса", width: 1250, height: 1250,
    detail: "Предмет, цена, срок подачи и объяснение предварительного отбора. Специалист может отметить карточку как подходящую, отклонить её или оставить на рассмотрении.",
  },
  {
    title: "Дневная сводка от 28 ноября",
    file: "daily-summary", kind: "Реконструкция интерфейса", width: 1250, height: 1250,
    detail: "Сводка за 28 ноября 2026 года показывает работу двух профилей. Это отдельный день после отчётного периода 20–27 ноября.",
  },
  {
    title: "Excel «Итоги недели»",
    file: "weekly-summary", kind: "Реконструкция интерфейса", width: 1250, height: 938,
    detail: "Общие итоги за 20–27 ноября и разбивка по двум направлениям. В сводке видно, сколько закупок требует решения специалиста.",
  },
  {
    title: "Excel «Подходящие»",
    file: "selected-tenders", kind: "Реконструкция интерфейса", width: 1250, height: 938,
    detail: "Фрагмент листа с тремя позициями. В строках указаны предмет, срок подачи, направление и причина отбора.",
  },
  {
    title: "Excel «На рассмотрении»",
    file: "registry-pending", kind: "Визуализация данных реестра", width: 1600, height: 856,
    detail: "Три закупки за отчётный период, по которым требовалось решение специалиста. В реестре сохранены вопросы о составе услуг и формате работ.",
  },
  {
    title: "Excel «Весь реестр»",
    file: "registry-excluded", kind: "Визуализация данных реестра", width: 1600, height: 632,
    detail: "Три исключённые закупки из 341. Фрагмент показывает разные причины отсева: отсутствие ключевых слов, смысловое несоответствие и стоп-фразу.",
  },
] as const;

export const tenderInterfaceEvidence = [
  {
    title: "Карточка закупки в Telegram",
    file: "tender_card_public.webp", kind: "Скриншот от 13 октября 2026 года", width: 566, height: 590,
    detail: "Карточка показывает предварительный анализ, ссылку «Файлы» и кнопку «Подходит».",
  },
  {
    title: "Дневная сводка в Telegram",
    file: "tender_daily_match_public.webp", kind: "Скриншот от 7 октября 2026 года", width: 587, height: 917,
    detail: "В октябрьской сводке видны статистика поиска и ссылки на закупки, которые требовали решения.",
  },
] as const;

export const tenderRegistryEvidence = tenderCaseEvidence.slice(2);

export const tenderEvidenceUrl = (file: string) => {
  if (file.includes(".")) return "/cases/neurotenderolog/" + file;
  return `${file.startsWith("registry-") ? "/cases/neurotenderolog" : "/neurotenderolog/examples"}/${file}.webp`;
};
