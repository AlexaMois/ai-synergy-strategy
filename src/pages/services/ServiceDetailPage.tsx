import { trainingFormats, trainingTitle } from "@/data/expertOffers";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import { getServiceBySlug } from "@/data/services";
import BrandSketch from "@/components/BrandSketch";
import trainingSketch from "@/assets/sketches/black-titanium/training-workshop.webp";
import { journeyForService, serviceAcceptance } from "@/data/serviceJourneys";
import { setContactIntent } from "@/lib/contactIntent";

const seo: Record<string,{title:string;h1:string;description:string}> = {
  "owner-digital-session": { title:"Стратегическая встреча для собственника за 17 000 ₽",h1:"Выберите первый приоритет за одну стратегическую встречу",description:"Личный разбор текущей ситуации с Александрой. Главное ограничение, первый шаг, ответственность и письменные выводы на одной странице. 17 000 ₽." },
  "digital-development-strategy": { title:"Стратегия цифрового развития бизнеса на 90 дней",h1:"План цифровых изменений на 90 дней",description:"Анализ нескольких процессов, интервью и порядок действий на 90 дней. Стратегия цифрового развития бизнеса за 78 000 ₽." },
  "digital-audit": { title:"Комплексный аудит бизнес-процессов",h1:"Комплексный аудит бизнес-процессов",description:"Карта процессов и потерь, приоритеты, предварительная экономика и дорожная карта на 90 дней. Аудит от 116 000 ₽." },
  "digital-solution-design": { title:"Проектирование и разработка цифрового решения",h1:"Рабочее цифровое решение для одной задачи бизнеса",description:"Проектирование, интеграции, тестирование, запуск и передача решения. Разработка под процесс от 260 000 ₽." },
  "implementation-support": { title:"Управление и сопровождение цифрового внедрения",h1:"Доведём цифровое внедрение до рабочего результата",description:"Ответственные, этапы, подрядчики, сроки, приёмка и обучение сотрудников. Сопровождение внедрения 89 000–170 000 ₽ в месяц." },
  "digital-tools-support": { title:"Эксплуатация и сопровождение цифровых инструментов",h1:"Работающая система под контролем",description:"Мониторинг обращений, исправления, инструкции и развитие внедрённых решений. Сопровождение 35 000–89 000 ₽ в месяц." },
  "digital-tools-program": { title:"Обучение сотрудников ИИ: корпоративная программа",h1:"Обучение сотрудников работе с ИИ",description:"Корпоративная программа «Цифровые инструменты для бизнеса»: компактная от 68 000 ₽, практическая 120 000 ₽, персонализированная 160 000 ₽ за группу." },
};
const fixed = (price:string)=> !/(от|–|-|\/мес)/.test(price);

const ServiceDetailPage = () => {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  if (!service) return <Navigate to="/services" replace />;

  const journey = journeyForService(service.slug);
  const detail = serviceAcceptance[service.slug];
  const meta = seo[service.slug];
  const includes = service.sections.find(item=>item.heading==="Что входит");
  const forWhom = service.sections.find(item=>item.heading==="Подходит, если");
  const url = "https://aleksamois.ru" + service.href + "/";
  const inquiryId=service.slug==="digital-audit"?"expert-audit":service.slug==="digital-solution-design"?"automation-custom-software":service.slug==="digital-tools-program"?"expert-training":undefined;
  const inquiryFormat=service.slug==="digital-audit"?"audit":service.slug==="digital-tools-program"?"training":"project";
  const inquiryHref=inquiryId?"/start?offer="+inquiryId+"&format="+inquiryFormat+"#contact":"/start";
  const openInquiry = () => setContactIntent({
    kind: "implementation",
    ...(inquiryId?{offerId:inquiryId,offerLabel:service.title,format:inquiryFormat,sourcePath:service.href,context:null}:{}),
    process: "Услуга: " + service.title + ". Маршрут: " + journey.title + ". Источник: " + service.href,
  });

  return (
    <PageTransition>
      <Helmet>
        <title>{meta.title} | НейроРешения</title>
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <PageBreadcrumbs currentPage={service.shortTitle} parentPages={[{label:"Услуги",href:"/services"},{label:journey.title,href:journey.href}]} />
        <main>
          <section className="px-4 pt-4 md:px-6 md:pt-5">
            <div className="container mx-auto max-w-7xl">
              <div data-bt-audit-hero={service.slug==="digital-audit"?true:undefined} className="grid items-center gap-5 overflow-hidden rounded-[30px] bg-surface-sand p-7 shadow-plate md:grid-cols-12 md:rounded-[40px] md:p-12">
                <div className="min-w-0 md:col-span-8">
                  
                  <h1 className="max-w-4xl text-3xl font-bold leading-tight text-foreground md:text-5xl">{meta.h1}</h1>
                  {service.slug === "digital-tools-program" && <p className="mt-3 max-w-3xl text-base text-foreground/75">{trainingTitle}</p>}
                  <p className="mt-5 max-w-3xl text-base leading-relaxed text-foreground/75 md:text-lg">{service.subtitle}</p>
                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link to={inquiryHref} onClick={openInquiry} className="bt-cta-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background hover:bg-foreground/85">
                      {detail.cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to={journey.href} className="bt-cta-text inline-flex min-h-12 items-center gap-2 font-medium text-primary-dark hover:underline">
                      <ArrowLeft className="h-4 w-4" /> Весь маршрут
                    </Link>
                  </div>
                </div>
                <div className="flex justify-center md:col-span-4 md:justify-end">
                  {service.slug==="digital-audit"?<BrandSketch name="auditLeakingPipe" className="bt-audit-sketch"/>:service.slug === "digital-tools-program" ? <img src={trainingSketch} alt="" className="bt-editorial-sketch" decoding="async" /> : <BrandSketch name="automation" tone="graphite" className="bt-editorial-sketch"/>}
                </div>
              </div>
            </div>
          </section>

          {service.slug === "digital-tools-program" && <div className="container mx-auto max-w-7xl px-4 pt-5 md:px-6">
            <Link to="/services/ai-practice" className="bt-cta-text inline-flex items-center gap-2 font-medium">Очный практический курс ИИ в Красноярске. Открыта предварительная запись на следующий поток. Даты обучения будут объявлены дополнительно. <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>}

          <section className="container mx-auto max-w-7xl px-4 py-14 md:py-20">
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary-dark">Конкретная задача</p>
                <h2 className="text-3xl font-bold text-foreground">Зачем нужен этот этап</h2>
              </div>
              <div className="grid gap-4 md:col-span-8">
                <div className="rounded-[24px] bg-card p-6 shadow-card">
                  <h3 className="text-lg font-bold text-foreground">Рабочий результат</h3>
                  <p className="mt-3 text-base leading-relaxed text-foreground/75">{detail.task}</p>
                </div>
                <div className="rounded-[24px] bg-surface-mint p-6">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-foreground"><CheckCircle2 className="h-5 w-5 text-primary-dark"/> Как подтверждаем выполнение</h3>
                  <p className="mt-3 text-base leading-relaxed text-foreground/75">{detail.proof}</p>
                </div>
              </div>
            </div>
          </section>

          {service.slug === "digital-audit" && (
            <section id="stalled-implementation" className="container mx-auto max-w-7xl scroll-mt-28 px-4 pb-12" aria-labelledby="stalled-implementation-heading">
              <div className="rounded-[24px] border border-border bg-white p-6 text-foreground md:p-8">
                <h2 id="stalled-implementation-heading">Внедрение остановилось. Что нужно, чтобы запустить один этап?</h2>
                <p className="mt-3 max-w-3xl">Разберём, на каком шаге остановилось внедрение и какой результат ждёт команда. Определим, что проверить, кто принимает решение и по каким признакам этап готов к запуску.</p>
                <p className="mt-3 max-w-3xl">Для первого разбора подготовьте список систем, статус работ и один пример операции. Если вопрос затрагивает несколько процессов и подразделений, оценим объём комплексного аудита.</p>
                <Link className="mt-4 inline-flex items-center gap-2 font-semibold underline underline-offset-4" to="/start?offer=expert-onsite&format=consultation#contact">
                  Записаться на экспертную консультацию <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          {service.slug === "digital-audit" && <section className="container mx-auto max-w-7xl px-4 pb-12" aria-labelledby="audit-roadmap">
            <div className="rounded-[24px] border border-border p-6 md:p-8">
              <h2 id="audit-roadmap">Дорожная карта на 90 дней</h2>
              <p className="mt-3 max-w-3xl">По каждому этапу руководитель видит приоритет, действие, ответственного, контрольный срок и критерий результата. План помогает поручить работу и проверить исполнение.</p>
              <h3 className="mt-6">Пример строки дорожной карты</h3>
              <p className="mt-2">Учебный пример без данных клиента. Срок и критерий показаны для иллюстрации формата.</p>
              <dl className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div><dt className="font-semibold">Потеря</dt><dd>Сотрудники вручную сводят данные из нескольких таблиц.</dd></div>
                <div><dt className="font-semibold">Первый этап • дни 1–30</dt><dd>Выбрать общий шаблон и проверить сведение данных на одном подразделении.</dd></div>
                <div><dt className="font-semibold">Ответственный</dt><dd>Руководитель подразделения.</dd></div>
                <div><dt className="font-semibold">Критерий результата</dt><dd>Итоги тестового отчёта совпадают с исходными таблицами. Время подготовки зафиксировано.</dd></div>
              </dl>
            </div>
          </section>}

          {service.slug === "digital-tools-program" && <section id="training-formats" className="container mx-auto max-w-7xl scroll-mt-28 px-4 pb-12">
            <h2>Выберите формат для вашей команды</h2>
            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              {trainingFormats.map(item => <article key={item.id} id={item.id} className="flex min-w-0 scroll-mt-28 flex-col items-start gap-3 rounded-[24px] border border-border p-5" data-training-format={item.id}>
                <h3>{item.title}</h3>
                <p className="bt-display-number text-2xl">{item.price} <span className="sr-only">за группу</span></p>
                <p><strong>{item.hours} ч</strong> · {item.schedule}</p>
                <p><strong>Состав:</strong> {item.contents}</p>
                <p><strong>Результат:</strong> {item.result}</p>
                <Link to={"/start?offer=" + item.id + "&format=training#contact"} onClick={() => setContactIntent({ kind: "implementation", offerId: item.id, offerLabel: trainingTitle + " · " + item.title, format: "training", sourcePath: service.href, context: null, process: trainingTitle + " · " + item.title })} className="bt-cta-text mt-auto inline-flex items-center gap-2">Обсудить формат <ArrowRight size={16} className="shrink-0" aria-hidden="true"/></Link>
              </article>)}
            </div>
            <p className="mt-4 max-w-3xl">Цены указаны за группу. Подтверждаем программу, задачи команды, разрешённые материалы и график до начала. Платные сервисы, разработка и интеграции рассчитываются отдельно. Индивидуальные программы оцениваем по смете.</p>
          </section>}

          {forWhom?.list && (
            <section className="container mx-auto max-w-7xl px-4 pb-14 md:pb-20">
              <div className="grid gap-8 md:grid-cols-12">
                <h2 className="text-2xl font-bold text-foreground md:col-span-4 md:text-3xl">Когда этот формат подходит</h2>
                <ul className="grid gap-3 md:col-span-8">
                  {forWhom.list.map((item,i)=>(
                    <li key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-base leading-relaxed text-foreground/80">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-dark" aria-hidden="true"/><span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {includes?.list && (
            <section className="bg-white py-14 text-foreground md:py-20">
              <div className="container mx-auto max-w-7xl px-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-foreground">Состав работ</p>
                <h2 className="mb-8 text-3xl font-bold text-foreground md:text-4xl">Что входит в формат</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {includes.list.map((item,i)=>(
                    <div key={i} className="rounded-[20px] border border-border bg-white p-5">
                      <span className="text-sm font-bold text-foreground">{String(i+1).padStart(2,"0")}</span>
                      <p className="mt-3 leading-relaxed text-foreground/90">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="container mx-auto max-w-7xl px-4 py-14 md:py-20">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] border border-border p-6 md:p-8">
                <ShieldCheck className="mb-4 h-7 w-7 text-primary-dark" aria-hidden="true"/>
                <h2 className="text-xl font-bold text-foreground">Люди и ответственность</h2>
                <p className="mt-3 leading-relaxed text-foreground/75">{detail.people}</p>
                {service.slug==="digital-audit"&&<p className="mt-3 text-foreground/75"><strong>Чем аудит отличается от бесплатной проверки?</strong> Бесплатная проверка даёт предварительный результат по одной операции. Аудит охватывает согласованные процессы и подразделения и даёт подробную дорожную карту на 90 дней. Итоговая цена зависит от числа отделов и процессов. <Link className="underline underline-offset-4" to="/start">Открыть бесплатную проверку</Link>.</p>}
              </div>
              <div className="rounded-[24px] border border-border p-6 md:p-8">
                <ArrowRight className="mb-4 h-7 w-7 text-primary-dark" aria-hidden="true"/>
                <h2 className="text-xl font-bold text-foreground">Следующий шаг</h2>
                <p className="mt-3 leading-relaxed text-foreground/75">{detail.next}</p>
                {service.slug==="digital-tools-program"&&<p className="mt-3 text-foreground/75"><strong>Что сотрудники делают на занятиях?</strong> Практикуются на своих рабочих задачах: формулируют запросы, работают с документами, таблицами и источниками, проверяют результат и соблюдают правила работы с данными.</p>}
              </div>
            </div>
          </section>

          <section className="container mx-auto max-w-7xl px-4 pb-10">
            <div className="flex flex-col gap-6 rounded-[30px] bg-foreground p-7 text-background md:flex-row md:items-center md:justify-between md:p-10">
              <div className="max-w-2xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">Стоимость формата</p>
                <p className="bt-display-number text-3xl font-bold md:text-4xl !text-white">{service.price}</p>
                <p className="mt-3 text-sm leading-relaxed text-background/75">
                  {fixed(service.price) ? "Фиксированная цена. Состав и результат услуги согласуются до начала." : "Объём, этапы, срок и окончательная стоимость согласуются по задаче."}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3">
                <Link to={inquiryHref} onClick={openInquiry} className="bt-cta-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-semibold text-foreground">
                  {detail.cta} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/pricing" className="bt-cta-text inline-flex items-center justify-center gap-2 text-sm font-semibold text-background/85 hover:text-background">
                  Все цены <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
};
export default ServiceDetailPage;
