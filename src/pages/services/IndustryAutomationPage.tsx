import { Link } from "react-router-dom";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import PageTransition from "@/components/PageTransition";
import Footer from "@/components/Footer";
import PillButton from "@/components/PillButton";
import { consultation } from "@/data/expertOffers";
import { setContactIntent } from "@/lib/contactIntent";
import truck from "@/assets/sketches/black-titanium/mini-fleet-maintenance.webp";
import book from "@/assets/sketches/black-titanium/knowledge-book-key.webp";

const industries = {
  transport: {
    title: "Автоматизация транспортной компании",
    sector: "Транспорт и логистика",
    art: truck,
    lead: "Собираем заявки на грузоперевозки из сообщений и звонков в единый реестр. Диспетчер видит маршрут, срок и ответственного по каждому заказу.",
    action: "Разобрать приём заявок",
    offer: "automation-process",
    question: "Как заявка доходит до диспетчера",
    steps: [
      ["Приём заявки", "Менеджер передаёт голосовое сообщение. Система выделяет адреса погрузки и доставки, дату, сведения о грузе и телефон клиента."],
      ["Проверка данных", "Если клиент назвал только город или изменил дату, диспетчер уточняет детали. Возможные дубли сверяем с открытыми заявками."],
      ["Передача в работу", "Подтверждённая заявка получает статус и ответственного. Если заказы ведутся в 1С, отдельно согласуем поля и проверим передачу на примерах."],
    ],
    metric: "9–12 часов",
    evidence: "в неделю экономят три сотрудника «Грузового Экспресса» вместе. Команда передаёт голосовые заявки в единый реестр и следит за их статусом.",
    caseUrl: "/cases/cargo-express/#cargo-results",
    caseName: "Как «Грузовой Экспресс» принимает заявки",
    trial: "Как проверить результат на ваших рейсах",
    sample: "Для первой проверки выберите обычную заявку, повторное сообщение и заказ с изменением маршрута. Сравним время регистрации, число пропусков и дублей. Отдельно проверим, кто получает заявку на уточнение.",
    cost: "На стоимость влияют каналы приёма заявок, правила проверки и обмен с 1С. Если достаточно единого реестра, начнём с него.",
    related: [
      ["/mini-agents/customer-voice-requests/", "Голосовые заявки в таблицу"],
      ["/mini-agents/fleet-docs-maintenance/", "Контроль документов и ТО транспорта"],
      ["/cases/aktransservice/", "Цифровизация «АкТрансСервиса»"],
    ],
  },
  production: {
    title: "Автоматизация производства с помощью ИИ",
    sector: "Производство",
    art: book,
    lead: "Настраиваем поиск по технической документации на рабочем месте. Оператор задаёт вопрос и открывает нужный раздел инструкции, а технолог контролирует версии документов.",
    action: "Разобрать поиск в цехе",
    offer: "product-knowledge-management",
    question: "Как оператор находит нужную инструкцию",
    steps: [
      ["Выбор участка", "Вместе с мастером собираем частые вопросы смены. Технолог определяет, какие инструкции действуют на участке и кто утверждает изменения."],
      ["Поиск по документам", "Сотрудник сканирует код на рабочем месте и задаёт вопрос. Система ищет ответ в разрешённых документах по выбранному оборудованию."],
      ["Проверка источника", "Оператор сверяет ответ с исходным разделом и версией инструкции. Если подтверждения в документах нет, вопрос получает технолог."],
    ],
    metric: "3 секунды",
    evidence: "потребовалось системе, чтобы ответить на технический вопрос в проекте производственной компании. Оператор открывает поиск по коду прямо на рабочем месте.",
    caseUrl: "/cases/production-doc-search/#case-outcomes",
    caseName: "Как устроен поиск на производстве",
    trial: "Какие вопросы взять для проверки",
    sample: "Выберите вопрос с точным ответом, две редакции одной инструкции и вопрос за пределами базы. Вместе с технологом проверим время поиска, точность ссылки и передачу спорного вопроса специалисту.",
    cost: "На стоимость влияют число и форматы инструкций, качество сканов, правила доступа и порядок обновления версий. Для оценки достаточно описать один участок.",
    related: [
      ["/products/knowledge-management/", "Корпоративный портал знаний"],
      ["/mini-agents/employee-permits/", "Контроль допусков сотрудников"],
      ["/services/vnedrenie-ii-v-biznes/#pilot-acceptance", "Критерии приёмки пилота с ИИ"],
    ],
  },
} as const;

export default function IndustryAutomationPage({ industry }: { industry: keyof typeof industries }) {
  const page = industries[industry];
  const remember = (format: "project" | "onsite" | "online") => setContactIntent({
    kind: format === "project" ? "implementation" : "onsite",
    offerId: format === "project" ? page.offer : consultation.id,
    offerLabel: format === "project" ? page.title : consultation.title,
    format,
    sourcePath: window.location.pathname,
    context: null,
  });
  return (
    <PageTransition>
      <PageBreadcrumbs currentPage={page.sector} parentPages={[
        { label: "Услуги", href: "/services/" },
        { label: "Автоматизация", href: "/services/automation/" },
      ]} />
      <main className="container mx-auto max-w-7xl space-y-10 px-4 pb-14 pt-5 md:space-y-14">
        <section className="grid items-center gap-6 rounded-[32px] bg-surface-mint p-5 md:grid-cols-[3fr_2fr] md:p-10">
          <div className="min-w-0">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest">Красноярск и вся Россия</p>
            <h1 className="break-words text-3xl font-bold leading-tight md:text-4xl">{page.title}</h1>
            <p className="my-5 max-w-2xl leading-relaxed md:text-lg">{page.lead}</p>
            <PillButton to={`/start/?offer=${page.offer}&format=project#contact`} onClick={() => remember("project")}>{page.action}</PillButton>
          </div>
          <img className="mx-auto h-36 w-full max-w-sm object-contain md:h-64" src={page.art} alt="" />
        </section>
        <section>
          <h2 className="mb-5">{page.question}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {page.steps.map(([title, detail], i) => (
              <article key={title} className="rounded-3xl border border-border p-6">
                <span className="font-serif text-3xl italic text-primary-dark">0{i + 1}</span>
                <h3 className="my-3">{title}</h3>
                <p className="leading-relaxed">{detail}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="grid items-start gap-7 md:grid-cols-2">
          <div className="rounded-[28px] bg-foreground p-6 text-background md:p-9">
            <h2 className="!text-accent">{page.metric}</h2>
            <p className="my-4 !text-background">{page.evidence}</p>
            <Link className="font-semibold !text-background underline underline-offset-4" to={page.caseUrl}>{page.caseName}</Link>
          </div>
          <div className="md:py-5">
            <h2>{page.trial}</h2>
            <p className="mt-4 leading-relaxed">{page.sample}</p>
          </div>
        </section>
        <section className="rounded-[28px] border border-border p-5 md:p-9">
          <h2>От чего зависит стоимость внедрения</h2>
          <p className="mt-4 max-w-3xl">{page.cost}</p>
          <p className="my-5 max-w-3xl">Консультация за <strong>{consultation.price}</strong> длится до часа. В Красноярске приедем к вам, в других городах проведём встречу онлайн. Вы получите письменные рекомендации и ориентир по бюджету. {consultation.credit}</p>
          <div className="flex flex-wrap gap-4">
            <PillButton to={`/start/?offer=${consultation.id}&format=onsite#contact`} onClick={() => remember("onsite")}>Записаться на выезд</PillButton>
            <PillButton variant="outline-dark" to={`/start/?offer=${consultation.id}&format=online#contact`} onClick={() => remember("online")}>Записаться онлайн</PillButton>
          </div>
        </section>
        <nav aria-label="Связанные решения" className="flex flex-wrap gap-x-7 gap-y-4">
          {page.related.map(([to, label]) => <Link key={to} to={to} className="font-semibold underline underline-offset-4">{label}</Link>)}
        </nav>
      </main>
      <Footer />
    </PageTransition>
  );
}
