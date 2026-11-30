import { CircleCheck, ClipboardList, Clock3, FileSearch, Globe2, ListChecks, MessageSquare, ScanSearch, UserRoundCheck } from "lucide-react";
import type { ProcessFlowNode } from "@/components/ProcessFlowDiagram";
import { tenderCaseCounts, tenderCasePeriod } from "./tenderCase";

const branchNodes = [
  { id: "selected", title: "Подходят", detail: "Карточки в MAX или Telegram. По кнопке «Подходит» можно запросить разбор доступных документов.", icon: CircleCheck, tone: "selected" },
  { id: "pending", title: "Требуют решения", detail: "Откройте доступные ссылки в дневной сводке. Недельный список спорных закупок есть на листе «На рассмотрении».", icon: MessageSquare, tone: "pending" },
  { id: "excluded", title: "Вне заданных критериев", detail: "Например, закупка на оборудование выходит за рамки поиска услуг. Причина по каждой закупке указана в реестре.", icon: ListChecks, tone: "excluded" },
] as const satisfies readonly ProcessFlowNode[];

export const tenderFlowBranches = branchNodes;
export const tenderWeekBranches = branchNodes.map(node => ({
  ...node,
  value: tenderCaseCounts[node.id],
  ...(node.id === "excluded" ? { detail: "Вне критериев ИИ-консалтинга и ИИ-разработки. Например, вместо услуг заказчик запрашивал поставку оборудования для запуска ИИ." } : {}),
}));
export const tenderWeekStart = [
  { id: "checked", title: "Проверенных закупок", value: tenderCaseCounts.checked, icon: ScanSearch, tone: "ink" },
] as const satisfies readonly ProcessFlowNode[];
const start = [
  { id: "sources", title: "400+ закупочных площадок", detail: "Государственные и коммерческие закупки.", icon: Globe2 },
  { id: "search", title: "Ежедневный поиск", detail: "Сервис собирает новые предложения, включая выходные.", icon: Clock3 },
  { id: "criteria", title: "Критерии вашей компании", detail: "Вы задаёте виды работ, географию, бюджет и ограничения.", icon: ClipboardList },
] as const satisfies readonly ProcessFlowNode[];
const filter = { id: "filter", title: "Смысловой отбор с ИИ", detail: "ИИ сопоставляет предмет и условия закупки с заданными критериями.", icon: FileSearch, tone: "ink" } as const;
export const tenderFlowStart = [...start, filter];
export const tenderCaseFlowStart = [
  ...start.slice(0, 2),
  { ...start[2], title: "Два направления поиска", detail: "«НейроРешения» задали критерии для ИИ-консалтинга и ИИ-разработки." },
  { ...filter, title: "Проверено по критериям", value: tenderCaseCounts.checked, detail: "Данные реестра за " + tenderCasePeriod + "." },
];
export const tenderReportNode = {
  id: "register", title: "Полный пятничный Excel-реестр",
  detail: "Все три статуса и причины отбора доступны для проверки. Файл приходит в MAX.",
  icon: ClipboardList, tone: "steel", sources: ["selected", "pending", "excluded"],
} as const;
export const tenderFlowOutcomes = [
  { id: "decision", title: "Оперативное решение об участии", detail: "По карточке или дневной сводке предприниматель или специалист сверяет условия и решает, подавать ли заявку.", icon: UserRoundCheck, sources: ["selected", "pending"] },
  { ...tenderReportNode, title: "Пятничный контроль качества", detail: "Сверьте все три статуса и причины отбора по Excel-реестру в MAX. Для уточнения критериев передайте команде номер закупки." },
] as const;
export const tenderWeekOutcomes = [tenderReportNode];
