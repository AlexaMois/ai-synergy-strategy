import { adaptation } from "@/data/expertOffers";
import BrandSketch from "@/components/BrandSketch";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CheckCircle2, FileText, Mail, Database, UserRound } from "lucide-react";
import PillButton from "@/components/PillButton";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import FAQTeaser from "@/components/FAQTeaser";
import { setContactIntent } from "@/lib/contactIntent";

const stages = [
  { n:"01", title:"Выбираем одну операцию", text:"Определяем начало, конец, текущих участников, источники и ручные переходы." },
  { n:"02", title:"Фиксируем исходные показатели", text:"Считаем операции, время, ошибки, ручные касания и доступность данных." },
  { n:"03", title:"Проектируем и проверяем", text:"Согласуем, какие операции и системы входят в проект, какие исключения проверяет сотрудник и по каким примерам принимаем результат." },
  { n:"04", title:"Запускаем и измеряем", text:"Проводим приёмку, обучаем сотрудников и сравниваем работу до и после." },
];
const metrics = [
  { title:"Количество операций", detail:"Сколько заявок, документов или записей проходит за период" },
  { title:"Время обработки", detail:"Сколько минут сотрудник тратит на одну операцию" },
  { title:"Ручные касания", detail:"Сколько раз информацию копируют, пересылают или сверяют" },
  { title:"Ошибки и исключения", detail:"Что требует исправления или решения ответственного" },
];
const faq = [
  { question: "Как принимается результат проекта?", answer: "До разработки согласуем контрольные примеры и ожидаемый результат. На приёмке проверяем эти примеры и сравниваем показатели с исходными." },
  { question:"Можно ли сохранить действующие 1С и систему учёта клиентов?", answer:"Да. Сначала оцениваем текущие инструменты и доступные способы обмена данными. Проект строится вокруг согласованного рабочего процесса." },
  { question:"Где применяется ИИ?", answer:"В задачах понимания писем, документов, сообщений и контекста. Стандартные правила, статусы и передачи можно автоматизировать обычными интеграциями." },
  { question:"Как оценивается стоимость?", answer:"Комплексная автоматизация бизнеса стоит от 260 000 ₽. Итоговая смета зависит от объёма, данных, интеграций и критериев приёмки. Разовую адаптацию действующей системы оцениваем по согласованному объёму." },
  { question:"Кто проверяет спорные случаи?", answer:"Заказчик назначает владельца процесса. Сотрудник получает исключения на проверку, а система сохраняет журнал действий." },
];

const Inquiry = ({ label, className = "" }: {label:string;className?:string})=>(
  <PillButton to="/start?offer=automation-process&format=project#contact" onClick={()=>setContactIntent({kind:"implementation",offerId:"automation-process",offerLabel:"Автоматизация бизнеса",format:"project",sourcePath:"/services/automation",context:null,process:"Автоматизация рабочего процесса"})} className={`bt-automation-cta ${className}`}>
    {label}
  </PillButton>
);

const AutomationHubPage = () => (
  <PageTransition>
    <Helmet>
      <title>Автоматизация бизнес-процессов и ручных операций в 1С/CRM | НейроРешения</title>
      <meta name="description" content="Убираем ручную передачу заявок и документов между почтой, мессенджерами, таблицами и 1С/CRM. Измеряем время, ошибки и стоимость операции. Проектирование, внедрение и контроль результата." />
      <link rel="canonical" href="https://aleksamois.ru/services/automation/" />
      <meta property="og:title" content="Автоматизация бизнес-процессов и ручных операций в 1С/CRM | НейроРешения" />
      <meta property="og:description" content="Убираем ручную передачу заявок и документов между почтой, мессенджерами, таблицами и 1С/CRM. Измеряем время, ошибки и стоимость операции. Проектирование, внедрение и контроль результата." />
      <meta property="og:url" content="https://aleksamois.ru/services/automation/" />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
    </Helmet>
    <div className="min-h-screen bg-background">
      <PageBreadcrumbs currentPage="Автоматизация операций" parentPages={[{ label:"Услуги",href:"/services" }]} />
      <main>
        <section className="px-4 pt-8 md:px-6 md:pt-12">
          <div className="container mx-auto max-w-7xl">
            <div className="grid items-center gap-8 rounded-[30px] bg-surface-mint px-6 py-10 shadow-plate md:grid-cols-12 md:rounded-[40px] md:px-12 md:py-16">
              <div className="min-w-0 md:col-span-7">
                <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-primary-dark">Основной маршрут · Сквозные операции</p>
                <h1 className="text-3xl font-bold leading-[1.07] tracking-tight text-foreground md:text-5xl">Комплексная автоматизация <span className="font-iriska font-normal italic text-accent">бизнеса</span></h1>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground/75 md:text-lg">Связываем сайт, таблицы и учётные системы, чтобы сотрудники видели, какие заказы дошли до 1С и где нужна проверка. До внедрения сверяем пропуски, дубли и время ручной работы.</p>
                <p className="mt-4 text-lg font-semibold">Проекты от 260 000 ₽</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Inquiry label="Обсудить проект" />
                  <Link className="bt-cta-text inline-flex min-h-12 items-center gap-2 px-3 font-semibold text-foreground hover:text-primary-dark" to="/cases/">Реальные кейсы <ArrowUpRight className="h-4 w-4" /></Link>
                </div>
              </div>
              <div className="min-w-0 rounded-[26px] bg-background p-5 shadow-card md:col-span-5 md:p-7">
                <BrandSketch name="automationCables" className="mx-auto mb-4 h-24 w-full object-contain"/>
                <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-primary-dark">Пример маршрута</p>
                <div className="space-y-3">
                  {[
                    {Icon:Mail,title:"Письмо, сообщение, документ",text:"Источники информации"},
                    {Icon:FileText,title:"Проверка и бизнес-правила",text:"Реквизиты, позиции, исключения"},
                    {Icon:Database,title:"Запись в 1С или систему учёта клиентов",text:"Действие в рабочей системе"},
                    {Icon:UserRound,title:"Подтверждение сотрудником",text:"Контроль спорных случаев"},
                  ].map(({Icon,title,text},i)=>(
                    <div key={title} className="flex items-center gap-3 rounded-xl border border-border p-3">
                      <Icon className="h-6 w-6 shrink-0 text-primary-dark" aria-hidden="true"/>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{title}</p>
                        <p className="text-sm text-foreground/65">{text}</p>
                      </div>
                      <span className="ml-auto shrink-0 text-xs text-primary-dark">{String(i+1).padStart(2,"0")}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/75">Схема иллюстрирует типовую операцию. Конкретные шаги утверждаются после изучения данных клиента.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-7xl px-4 py-14 md:py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary-dark">Когда подходит</p>
          <h2 className="max-w-3xl text-3xl font-bold leading-tight text-foreground md:text-4xl">Четыре направления автоматизации</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">{[["process","Комплексная автоматизация процессов","Связанный порядок выполнения операций, передачи данных и контроля результата."],["corporate-system","Корпоративные информационные системы","Единая рабочая среда, роли, документы, данные и отчётность."],["integration","Интеграция бизнес-систем","Согласованный обмен данными между существующими программами."],["custom-software","Индивидуальные программные решения","Инструмент под рабочий процесс и критерии приёмки предприятия."]].map(([id,title,body],i)=><article key={id} className={"rounded-[28px] p-7 text-[#212121] "+(i===0?"bg-surface-mint":i===1?"bg-surface-lavender":"bg-white border border-border")}><h3 className="text-xl font-bold !text-[#212121]">{title}</h3><p className="mt-3">{body}</p><Link className="inline-flex items-center gap-2 mt-4 font-semibold text-foreground underline" to={"/start?offer=automation-"+id+"&format=project#contact"} onClick={()=>setContactIntent({kind:"implementation",offerId:"automation-"+id,offerLabel:title,format:"project",sourcePath:"/services/automation",process:title,context:null})}>Обсудить проект <ArrowRight size={18}/></Link></article>)}</div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ["Входящие заявки","Сотрудники собирают сообщения из нескольких каналов и заносят данные в одну рабочую систему."],
              ["Документы и расчёты","Команда переносит реквизиты, позиции и суммы между файлами и учётными программами."],
              ["Контроль исполнения","Статусы и подтверждения собираются вручную из разных источников."]
            ].map(([title,body])=>(
              <article key={title} className="rounded-2xl border border-border bg-card p-6">
                <CheckCircle2 className="mb-4 h-6 w-6 text-primary-dark" aria-hidden="true"/>
                <h3 className="text-xl font-bold text-foreground">{title}</h3>
                <p className="mt-3 text-base leading-relaxed text-foreground/75">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="order-exchange" className="container mx-auto max-w-7xl scroll-mt-28 px-4 pb-14 md:pb-20" aria-labelledby="order-exchange-heading">
          <div className="rounded-[24px] border border-border bg-white p-6 text-foreground md:p-8">
            <h2 id="order-exchange-heading" className="max-w-3xl text-3xl font-bold leading-tight md:text-4xl">Как проверить обмен заказами между сайтом, Excel и 1С</h2>
            <p className="mt-4 max-w-3xl leading-relaxed">Сопоставим заказы сайта, строки Excel и записи в 1С за один период. Найдём пропуски, дубли и задержки и покажем, на каком шаге заказ требует внимания.</p>
            <ol className="mt-4 max-w-3xl list-decimal space-y-2 pl-5">
              <li>Определим роль Excel и поле, по которому одна и та же заявка узнаётся во всех системах.</li>
              <li>Сопоставим поля заказа, время передачи и подтверждение приёма в 1С. Посчитаем пропуски и время ручной проверки.</li>
              <li>На контрольной партии проверим повторную передачу, отсутствие дублей и журнал заказов, которые требуют внимания сотрудника.</li>
            </ol>
            <p className="mt-4 max-w-3xl leading-relaxed"><strong>Доработка конфигурации 1С.</strong> Если она нужна для обмена, согласуем объём и оценим эту работу отдельно.</p>
            <h3 className="mt-6 text-xl font-bold">Как передавать заявки из чата в 1С</h3>
            <p className="mt-3 max-w-3xl leading-relaxed">Согласуем, где приходит заявка, какие поля обязательны и куда записывать данные в 1С. Голосовое сообщение превращается в заполненную заявку, которую проверяет сотрудник. На контрольных примерах проверим запись, защиту от дублей и уведомление при ошибке передачи.</p>
            <p className="mt-4 max-w-3xl leading-relaxed">В кейсе «Грузовой Экспресс» единый реестр заявок из Telegram в Google Таблицах высвободил 9–12 часов в неделю у команды из трёх человек. Результат обмена с 1С проверяется отдельно на данных заказчика.</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PillButton to="/start/?offer=automation-integration&format=project#contact">Проверить передачу заявок и заказов</PillButton>
              <Link className="font-semibold underline underline-offset-4" to="/cases/cargo-express/#cargo-solution">Кейс «Грузовой Экспресс»</Link>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 text-foreground md:py-20">
          <div className="container mx-auto max-w-7xl px-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-foreground">Приёмка по фактам</p>
            <h2 className="max-w-3xl text-3xl font-bold leading-tight text-foreground md:text-4xl">Как доказываем ценность операции</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-foreground/75">Измерения до и после согласуем на одном и том же типе работы. Отдельно проверяем качество результата и путь обработки исключений.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.map(metric=>(
                <div key={metric.title} className="rounded-2xl border border-border bg-white p-5">
                  <h3 className="text-xl font-bold text-foreground">{metric.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-foreground/85">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-7xl px-4 py-14 md:py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary-dark">Порядок работы</p>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">От проверки бизнес-процесса к работающему процессу</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {stages.map(stage=>(
              <div key={stage.n} className="rounded-[22px] bg-card p-6 shadow-card">
                <span className="text-xl font-bold text-primary-dark">{stage.n}</span>
                <h3 className="mt-3 text-xl font-bold text-foreground">{stage.title}</h3>
                <p className="mt-3 leading-relaxed text-foreground/75">{stage.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <Link to="/services/digital-audit" className="rounded-full border border-border px-4 py-3 font-semibold text-foreground hover:border-primary-dark">Комплексный аудит · от 116 000 ₽</Link>
            <Link to="/services/digital-solution-design" className="rounded-full border border-border px-4 py-3 font-semibold text-foreground hover:border-primary-dark">Индивидуальное программное решение</Link>
            <Link to="/services/avtomatizaciya-biznes-processov" className="bt-cta-text rounded-full border border-border px-4 py-3">Как автоматизировать бизнес-процесс</Link>
            <Link to="/services/vnedrenie-ii-v-biznes/" className="bt-cta-text rounded-full border border-border px-4 py-3">Как проходит пилот внедрения ИИ</Link>
            <Link to="/services/cifrovizaciya-biznesa" className="bt-cta-text rounded-full border border-border px-4 py-3">С чего начать цифровизацию бизнеса</Link>
            <Link to="/faq/#technical-obligations" className="rounded-full border border-border px-4 py-3 font-semibold text-foreground hover:border-primary-dark">Договорные условия эксплуатации</Link>
          </div>
        </section>

        <section className="container mx-auto max-w-7xl px-4 pb-16">
          <div id="adaptation" className="mb-12 scroll-mt-28 rounded-[24px] border border-border bg-white p-6 md:p-8">
            <h2>{adaptation.title}</h2>
            <p className="mt-3 max-w-3xl">Подходит, когда действующая система уже работает и нужно изменить конкретный сценарий, навыки, интеграции, источники данных или правила.</p>
            <p className="mt-3 max-w-3xl">Согласуем объём и разовую стоимость. На приёмке проверим изменённый сценарий и передадим актуальные инструкции. Обслуживание собственных решений согласуется отдельно по договору.</p>
            <PillButton to={"/start?offer=" + adaptation.id + "&format=adaptation#contact"} className="mt-5">Обсудить доработку</PillButton>
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary-dark">Реальные проекты</p>
          <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Посмотрите, как это работает</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {title:"Грузовой Экспресс",summary:"Единый учёт обращений из разных каналов.",href:"/cases/cargo-express"},
              {title:"АкТрансСервис",summary:"Корпоративные документы и знания в одном рабочем пространстве.",href:"/cases/aktransservice"},
              {title:"Производственная компания",summary:"Поиск инструкций в рабочих документах.",href:"/cases/production-doc-search"},
            ].map(item=>(
              <Link key={item.href} to={item.href} className="group rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-card">
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary-dark">{item.title}</h3>
                <p className="mt-3 text-base text-foreground/70">{item.summary}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-primary-dark">Открыть кейс <ArrowUpRight className="h-4 w-4" /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="container mx-auto max-w-7xl px-4 pb-12">
          <h2 className="mb-5">Автоматизация по отраслям и отделам</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Link to="/services/avtomatizaciya-transportnoy-kompanii/" className="rounded-3xl border border-border p-6 hover:shadow-card">
              <h3 className="mb-3">Автоматизация транспортной компании</h3>
              <p>От голосовой заявки до передачи заказа диспетчеру</p>
            </Link>
            <Link to="/services/avtomatizaciya-proizvodstva/" className="rounded-3xl border border-border p-6 hover:shadow-card">
              <h3 className="mb-3">Автоматизация производства с помощью ИИ</h3>
              <p>Поиск по действующим инструкциям на рабочем месте</p>
            </Link>
            <Link to="/services/avtomatizaciya-stroitelstva/" className="rounded-3xl border border-border p-6 hover:shadow-card">
              <h3 className="mb-3">Автоматизация строительства</h3>
              <p>Расчёт материалов по спецификации, проверка упаковок и бюджета закупки</p>
            </Link>
            <Link to="/services/avtomatizaciya-snabzheniya/" className="rounded-3xl border border-border p-6 hover:shadow-card">
              <h3 className="mb-3">Автоматизация снабжения</h3>
              <p>Сравнение предложений поставщиков по артикулам, единицам и ценам</p>
            </Link>
            <Link to="/services/avtomatizaciya-otdela-prodazh/" className="rounded-3xl border border-border p-6 hover:shadow-card">
              <h3 className="mb-3">Автоматизация отдела продаж</h3>
              <p>Передача заявок с сайта в систему учёта и уведомления менеджерам</p>
            </Link>
          </div>
        </section>
        <section className="px-4 pb-8 md:px-6 md:pb-10">
          <div className="container mx-auto flex max-w-7xl flex-col gap-6 rounded-[30px] bg-surface-sand p-7 md:flex-row md:items-center md:justify-between md:p-12">
            <div>
              <h2 className="text-2xl font-bold text-foreground md:text-3xl">Начнём с одного понятного процесса</h2>
              <p className="mt-3 max-w-2xl text-base text-foreground/75">Опишите текущую операцию и её участников. Первый шаг определим по фактам, масштабу и доступным данным.</p>
            </div>
            <Inquiry className="shrink-0" label="Обсудить мой процесс" />
          </div>
        </section>
        <FAQTeaser items={faq} />
      </main>
      <Footer />
    </div>
  </PageTransition>
);
export default AutomationHubPage;
