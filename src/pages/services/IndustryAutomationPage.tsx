import { Link } from "react-router-dom";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import PageTransition from "@/components/PageTransition";
import Footer from "@/components/Footer";
import PillButton from "@/components/PillButton";
import { consultation } from "@/data/expertOffers";
import { setContactIntent } from "@/lib/contactIntent";
import truck from "@/assets/sketches/black-titanium/mini-fleet-maintenance.webp";
import book from "@/assets/sketches/black-titanium/knowledge-book-key.webp";

import catalog from "@/data/commercialCatalog.json";
import { rubles } from "@/data/tenderCommercial";
import { licenseException } from "@/data/commercialTerms";
import materials from "@/assets/sketches/black-titanium/mini-reconcile.webp";
import prices from "@/assets/sketches/black-titanium/method-measure.webp";
import leads from "@/assets/sketches/black-titanium/routing.webp";

function solution(slug: string) {
  const agent = catalog.mini.find(item => item.slug === slug);
  if (!agent) throw new Error("Missing catalog solution: " + slug);
  return {
    metric: "от " + rubles(agent.price),
    caseUrl: "/mini-agents/" + slug + "/",
    caseName: agent.name,
    license: agent.license === "standard" ? "Ежемесячная лицензия оплачивается отдельно." : licenseException,
  };
}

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
      ["/mini-agents/management-dashboards/", "Управленческие панели на ваших данных"],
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
    metric: "Поиск",
    evidence: "по технической документации. Оператор открывает поиск по коду прямо на рабочем месте.",
    caseUrl: "/cases/production-doc-search/#case-outcomes",
    caseName: "Как устроен поиск на производстве",
    trial: "Какие вопросы взять для проверки",
    sample: "Выберите вопрос с точным ответом, две редакции одной инструкции и вопрос за пределами базы. Вместе с технологом проверим время поиска, точность ссылки и передачу спорного вопроса специалисту.",
    cost: "На стоимость влияют число и форматы инструкций, качество сканов, правила доступа и порядок обновления версий. Для оценки достаточно описать один участок.",
    related: [
      ["/services/avtomatizaciya-otdela-prodazh/", "Автоматизация отдела продаж"],
      ["/products/knowledge-management/", "Корпоративный портал знаний"],
      ["/mini-agents/employee-permits/", "Контроль допусков сотрудников"],
      ["/services/vnedrenie-ii-v-biznes/#pilot-acceptance", "Критерии приёмки пилота с ИИ"],
    ],
  },
  construction: {
    ...solution("construction-purchase-calculator"),
    title: "Автоматизация строительства",
    sector: "Строительство",
    art: materials,
    lead: "Помогаем подрядчику рассчитать закупку стройматериалов по спецификации. Снабженец видит количество упаковок, вес и бюджет по объекту до отправки заказа.",
    action: "Разобрать расчёт",
    offer: "automation-process",
    question: "Как из спецификации получить закупочную ведомость",
    steps: [
      ["Разобрать позиции", "Сопоставляем строки спецификации со справочником материалов. Проверяем, где расход указан в метрах, а поставщик отгружает товар бухтами."],
      ["Рассчитать закупку", "Применяем ваши нормы расхода и правила округления. Добавляем комплектующие и считаем стоимость по закупочным ценам."],
      ["Сверить с планом", "Сравниваем расчёт с заявкой прораба. Показываем разницу в количестве и рублях, чтобы снабженец проверил спорные позиции до заказа."],
    ],
    evidence: "за настройку калькулятора под один формат спецификации, ваши справочники и правила расчёта.",
    trial: "Пример расчёта для объекта",
    sample: "По спецификации нужно 235 метров кабеля. Поставщик продаёт целые бухты по 50 метров. При нулевом остатке на складе потребуется 5 бухт. Из 250 закупленных метров 15 останутся в запасе. Для проверки возьмём вашу ведомость и сравним итог по каждой позиции.",
    cost: "На первом разборе уточним, сколько форматов ведомостей используют прорабы. Дополнительные форматы, группы материалов и новые правила расчёта оцениваем отдельно.",
    related: [
      ["/products/knowledge-management/", "Корпоративный портал знаний"],
      ["/services/avtomatizaciya-snabzheniya/", "Как сравнить цены поставщиков"],
      ["/mini-agents/field-trip-reports/", "Отчёты с объекта"],
      ["/mini-agents/employee-permits/", "Допуски сотрудников"],
    ],
  },
  supply: {
    ...solution("market-price-analyst"),
    title: "Автоматизация снабжения и закупок",
    sector: "Снабжение",
    art: prices,
    lead: "Настраиваем еженедельное сравнение цен поставщиков. Снабженец получает отчёт с источниками и видит, по каким позициям стоит запросить новые условия.",
    action: "Сравнить предложения",
    offer: "automation-process",
    question: "Как сравнить предложения поставщиков",
    steps: [
      ["Выбрать товары", "Берём позиции, которые отдел закупает регулярно. Фиксируем артикул, характеристики и единицу измерения для сравнения."],
      ["Сопоставить цены", "Сверяем данные на сайтах поставщиков или в загруженных перечнях цен. Если характеристики расходятся, снабженец проверяет соответствие товара."],
      ["Проверить предложение", "В отчёте видны диапазон цен и источники. Перед заказом специалист уточняет наличие, сроки и условия доставки у выбранных поставщиков."],
    ],
    evidence: "за настройку еженедельного мониторинга до 50 позиций. В стоимость входит один тип источников на выбор.",
    trial: "Когда дешёвая упаковка обходится дороже",
    sample: "Например, один поставщик предлагает 10 деталей за 900 ₽, другой продаёт 12 за 1 020 ₽. За штуку получается 90 и 85 ₽ соответственно. На первой проверке сверим единицы измерения и цены с исходными предложениями.",
    cost: "Выберите один источник данных для начала работы. Несколько типов источников, расширение списка товаров и расчёт доставки оцениваем отдельно.",
    related: [
      ["/services/avtomatizaciya-stroitelstva/", "Закупка материалов по спецификации"],
      ["/mini-agents/management-dashboards/", "Показатели для руководителя"],
      ["/services/avtomatizaciya-biznes-processov/#data-reconciliation", "Сверка данных из разных систем"],
    ],
  },
  sales: {
    ...solution("website-crm-leads"),
    title: "Автоматизация отдела продаж",
    sector: "Продажи",
    art: leads,
    lead: "Передаём заявки с сайта в систему учёта клиентов. Менеджер получает ссылку на карточку с контактами и запросом покупателя. Руководитель может сверить обращения с сайта и созданные карточки.",
    action: "Разобрать путь заявки",
    offer: "automation-process",
    question: "Как заявка с сайта попадает к менеджеру",
    steps: [
      ["Согласовать поля", "Выбираем одну форму. Определяем, куда в карточке клиента передавать имя, телефон, интересующий товар и текст обращения."],
      ["Создать карточку", "После отправки формы система переносит согласованные данные в карточку заявки. Менеджеру остаётся проверить детали и связаться с покупателем."],
      ["Уведомить сотрудника", "Ответственный получает ссылку на заявку в выбранном канале. Проверяем, что сотрудник открывает нужную карточку и видит запрос целиком."],
    ],
    evidence: "за подключение одной формы сайта к согласованной системе учёта клиентов и уведомление ответственного по одному каналу.",
    trial: "Как проверить, что заявки доходят",
    sample: "Возьмём контрольные обращения с разными товарами и телефонами. Для каждого сверим время отправки, поля карточки и ссылку из уведомления. Отдельно разберём повторное обращение клиента и согласуем правило обработки дублей.",
    cost: "Сначала уточним число форм и получателей. Дополнительные формы, распределение между отделами и подключение других систем рассчитываем отдельно.",
    related: [
      ["/mini-agents/management-dashboards/", "Показатели для руководителя"],
      ["/mini-agents/customer-voice-requests/", "Заявки из голосовых сообщений"],
      ["/services/automation/#order-exchange", "Передача заказов в 1С"],
      ["/cases/cargo-express/#cargo-results", "Как «Грузовой Экспресс» ведёт учёт заявок"],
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
            {"license" in page && <p className="mb-4 !text-background">{page.license}</p>}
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
