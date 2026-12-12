import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bot, CalendarClock, ChartNoAxesCombined, ClipboardCheck, MessageSquareText, Network, Package, Workflow } from "lucide-react";
import BrandSketch, { type BrandSketchName } from "@/components/BrandSketch";
import catalog from "@/data/commercialCatalog.json";
import maxFilesSketch from "@/assets/sketches/black-titanium/mini-file-intake.webp";
import maxReconcileSketch from "@/assets/sketches/black-titanium/mini-reconcile.webp";
import excelDeadlineSketch from "@/assets/sketches/black-titanium/mini-deadline.webp";
import employeePermitsSketch from "@/assets/sketches/black-titanium/mini-employee-permits.webp";
import fleetMaintenanceSketch from "@/assets/sketches/black-titanium/mini-fleet-maintenance.webp";
import plaudMeetingsSketch from "@/assets/sketches/black-titanium/mini-plaud-meetings.webp";
import fieldTripReportsSketch from "@/assets/sketches/black-titanium/mini-field-trip-reports.webp";
import chatTasksSketch from "@/assets/sketches/black-titanium/mini-chat-tasks.webp";
import employeeMessagesSketch from "@/assets/sketches/black-titanium/mini-employee-messages.webp";
import "./commercial.css";

export const money = (amount: number) => amount.toLocaleString("ru-RU") + " ₽";
const mini = catalog.mini;
export const commercialDirections =[
 {id:"products",title:"Продукты",body:"НейроТендеролог и корпоративный портал знаний.",href:"/products",meta:"Подключение по задаче",Icon:Package,tone:"mint"},
 {id:"ai",title:"ИИ-агенты для бизнеса",body:"15 ИИ-агентов, «Гермес» и индивидуальная разработка ИИ-агентов.",href:"/ai-agents",meta:"ИИ-агенты от 25 000 ₽ · «Гермес» от 36 000 ₽",Icon:Bot,tone:"turquoise"},
 {id:"automation",title:"Комплексная автоматизация",body:"Связываем процессы, данные, сотрудников и системы.",href:"/services/automation",meta:"Проекты от 260 000 ₽",Icon:Network,tone:"white"},
 {id:"expert",title:"Экспертная работа",body:"Бесплатная проверка бизнес-процесса, экспертная консультация, аудит, корпоративное обучение и ДПО.",href:"/expert",meta:"Консультация 8 000 ₽",Icon:ClipboardCheck,tone:"mint"}
];

const homeSketches = ["products", "routing", "automation", "audit"] as const satisfies readonly BrandSketchName[];

function HomeDirectionGrid() {
  return (
    <div className="nr-directions">
      {[2, 0, 1, 3].map(index => {
        const { id, title, body, href, meta, Icon, tone } = commercialDirections[index];
        return (
          <Link key={id} to={href} className={`nr-dir nr-${tone} nr-dir-${index}`}>
            <Icon size={38} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
              <strong>{meta}</strong>
            </div>
            <ArrowUpRight className="nr-dir-arrow" size={24} aria-hidden="true" />
            <BrandSketch name={homeSketches[index]} className="nr-art bt-direction-sketch" />
          </Link>
        );
      })}
    </div>
  );
}

const miniCatalogSketches: Partial<Record<string, string>> = {
  "max-files": maxFilesSketch,
  "max-accounting-reconciliation": maxReconcileSketch,
  "excel-deadlines": excelDeadlineSketch,
  "employee-permits": employeePermitsSketch,
  "fleet-docs-maintenance": fleetMaintenanceSketch,
  "plaud-meetings": plaudMeetingsSketch,
  "field-trip-reports": fieldTripReportsSketch,
  "chat-tasks": chatTasksSketch,
  "employee-messages": employeeMessagesSketch,
};

export function MiniCard({ item, inCatalog = false }: { item: typeof mini[number]; inCatalog?: boolean }) {
  const sketch = inCatalog ? miniCatalogSketches[item.slug] : undefined;
  const Icon = item.group === "Финансы и аналитика" ? ChartNoAxesCombined
    : item.group === "Заявки" ? MessageSquareText
    : item.group === "Документы и контроль" ? CalendarClock : Workflow;

  return (
    <Link to={"/mini-agents/" + item.slug} className="nr-mini-card">
      {sketch ? <img className="nr-mini-sketch" src={sketch} alt="" width={96} height={58} loading="lazy" decoding="async" />
        : <div className="nr-card-icon"><Icon size={27} /></div>}
      <p className="nr-eyebrow">{item.group}</p>
      <h3>{item.name}</h3>
      <p>{item.headline}</p>
      <div className="nr-card-bottom"><strong>от {money(item.price)}</strong><ArrowUpRight aria-hidden="true" /></div>
      <small>Разовое внедрение</small>
    </Link>
  );
}
export function CommercialHome() {
  return (
    <div className="nr-commercial nr-home-commerce">
      <section className="nr-wrap nr-section" id="commercial-directions">
        <div className="nr-section-head">
          <h2>Решения для <em>вашего бизнеса</em></h2>
          <Link className="nr-text-link" to="/services">Все направления <ArrowRight size={18} /></Link>
        </div>
        <HomeDirectionGrid />
      </section>
      <section className="nr-wrap nr-section">
        <div className="nr-section-head">
          <div>
            <p className="nr-eyebrow">ИИ-агенты</p>
            <h2>Для одной задачи <em>один ИИ-агент</em></h2>
            <p>Выберите повторяющуюся рабочую задачу и узнайте стоимость внедрения.</p>
          </div>
          <Link className="nr-text-link" to="/mini-agents">Все 15 решений <ArrowRight size={18} /></Link>
        </div>
        <div className="nr-mini-grid">
          {[2, 7, 11, 13].map(index => <MiniCard item={mini[index]} key={mini[index].id} />)}
        </div>
      </section>
    </div>
  );
}
