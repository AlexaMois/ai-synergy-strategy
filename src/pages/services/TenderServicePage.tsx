import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, CalendarDays, FileSearch, ListChecks, MessageSquare, Settings2, Users } from "lucide-react";
import BrandSketch from "@/components/BrandSketch";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import PillButton from "@/components/PillButton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  rubles, tenderAudience, tenderComparison, tenderCoverage, tenderDuration, tenderFaq, tenderOffer, tenderPlans, tenderPlatforms,
  tenderReport, tenderResults, tenderReviewMinutes, tenderSetupDeadline, tenderStages, tenderStatusDetails,
  tenderTestEnd, tenderTestIncludes, tenderTrial, tenderWorkdays, tenderWorkflow,
} from "@/data/tenderCommercial";
import {
  tenderCaseCounts, tenderCaseOpportunityValue, tenderCasePath, tenderCasePeriod, tenderCasePrice,
  tenderCaseStatuses, tenderEvidenceUrl, tenderExclusionExamples, tenderInterfaceEvidence, tenderRegistryEvidence,
} from "@/data/tenderCase";
import TenderCalculator from "./TenderCalculator";
import TenderTrialForm, { tenderTrialAction } from "./TenderTrialForm";
import "./tender-commercial.css";

const outcomeIcons = [MessageSquare, FileSearch, CalendarDays, ListChecks, Settings2, Users];
const reviewTimes = [3, 5].map(minutes => tenderReviewMinutes(tenderCaseCounts.checked, minutes));

const onboarding = [
  ["Оставьте заявку", "Укажите компанию, телефон и удобный мессенджер."],
  ["Заполните анкету и оплатите тест", "Расскажите о компании и закупках, которые хотите получать."],
  ["Согласуйте профиль", "Проверим настройки и запустим поиск " + tenderSetupDeadline + "."],
  ["Оцените подборку за семь дней", "Проверяйте карточки, ежедневные итоги и пятничный реестр."],
  ["Выберите подписку", "Если формат подходит, согласуйте один из трёх периодов."],
] as const;

const quality = [
  ["Ежедневная статистика", "Сверяйте объём поиска и результаты отбора."],
  ["Excel-сверка", "По пятницам проверяйте итоги недели, статусы актуальных закупок и причины отсева."],
  ["Оценка в мессенджере", "Нажмите «Подходит», чтобы запросить углублённый разбор."],
  ["Разбор исключений", "Передайте номер закупки для проверки причины отсева."],
  ["Настройка профиля", "Уточняйте критерии по результатам проверки. Корректировка действующего профиля входит в подписку."],
  ["Контроль обработки", "При сбое команда проверяет статус операции и возможность повторной обработки."],
  ["Исключение дублей", "Закупки с тем же номером исключаются из повторной рассылки в пределах компании."],
] as const;

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ["Главная", "https://aleksamois.ru/"],
      ["Услуги", "https://aleksamois.ru/services/"],
      ["НейроТендеролог", "https://aleksamois.ru/services/neurotenderolog/"],
    ].map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "НейроТендеролог",
    applicationCategory: "BusinessApplication",
    url: "https://aleksamois.ru/services/neurotenderolog/",
    description: "Поиск и смысловой отбор закупок по профилю компании, разбор доступных документов по запросу и доставка карточек в MAX или Telegram.",
    offers: {
      "@type": "Offer",
      name: "Индивидуальное тестирование на семь дней",
      price: tenderTrial.price,
      priceCurrency: "RUB",
      url: "https://aleksamois.ru/services/neurotenderolog/#contact",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tenderFaq.flatMap(({ items }) => items.map(({ question, answer }) => ({
      "@type": "Question", name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    }))),
  },
];

const TrialLink = () => <PillButton href="#contact" size="md">{tenderTrialAction}</PillButton>;

function TenderFaqGroup({ title, items }: (typeof tenderFaq)[number]) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const renderItem = ({ question, answer }: (typeof items)[number]) => (
    <AccordionItem key={question} value={question} className="bt-faq-item">
      <AccordionTrigger className="bt-faq-trigger">{question}</AccordionTrigger>
      <AccordionContent forceMount className="bt-faq-answer nt-faq-answer">{answer}</AccordionContent>
    </AccordionItem>
  );

  return (
    <section className="nt-faq-group">
      <h3>{title}</h3>
      <Accordion type="multiple" className="bt-faq-list">
        {items.slice(0, 2).map(renderItem)}
        <div id={id} hidden={!expanded}>{items.slice(2).map(renderItem)}</div>
      </Accordion>
      <button type="button" className="bt-cta-text nt-faq-more" aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(value => !value)}>
        {expanded ? "Свернуть дополнительные вопросы" : `Показать ещё ${items.length - 2} вопросов`}
      </button>
    </section>
  );
}

function EvidenceCards({ examples }: { examples: readonly (typeof tenderInterfaceEvidence[number] | typeof tenderRegistryEvidence[number])[] }) {
  return (
    <div className="nt-grid nt-two">
      {examples.map(({ file, title, kind, detail, width, height }) => {
        const src = tenderEvidenceUrl(file);
        return (
          <figure className="nt-card nt-example" key={file}>
            <figcaption><p className="nt-kicker">{kind}</p><strong>{title}</strong><p>{detail}</p></figcaption>
            <a href={src} target="_blank" rel="noopener" aria-label={`Открыть изображение «${title}» в полном размере`}>
              <img src={src} alt={title} width={width} height={height} loading="lazy" />
              <span>Увеличить <ArrowUpRight size={16} aria-hidden="true" /></span>
            </a>
          </figure>
        );
      })}
    </div>
  );
}

export default function TenderServicePage() {
  return (
    <PageTransition>
      <Helmet><script type="application/ld+json">{JSON.stringify(schema)}</script></Helmet>
      <PageBreadcrumbs currentPage="НейроТендеролог" parentPages={[{ label: "Услуги", href: "/services" }]} />
      <main className="nt-page container mx-auto max-w-7xl px-4">
        <section className="nt-section nt-hero">
          <div className="nt-hero-copy">
            <p className="nt-kicker">Ваш персональный помощник по закупкам.</p>
            <h1>НейроТендеролог</h1>
            <h2>{tenderOffer}</h2>
            <p className="nt-lead">Получайте подходящие вашему бизнесу закупки, документацию и подробный ИИ-анализ прямо в MAX или Telegram. Сосредоточьтесь на перспективных контрактах и принятии решений.</p>
            <ul className="nt-list nt-hero-benefits">
              <li>Ежедневный поиск по {tenderCoverage} площадкам.</li>
              <li>Индивидуальный отбор под ваш бизнес.</li>
              <li>Документация по ссылке на Яндекс.Диск.</li>
              <li>Подробный анализ закупки одним нажатием.</li>
              <li>Полный контроль результатов поиска.</li>
            </ul>
            <dl className="nt-metrics">
              <div><dt className="bt-display-number">{tenderCoverage}</dt><dd>Закупочных площадок</dd></div>
              <div><dt className="bt-display-number">{tenderTrial.days} дней</dt><dd>Тестирования</dd></div>
              <div><dt className="bt-display-number">{rubles(tenderTrial.price)}</dt><dd>Стоимость теста</dd></div>
            </dl>
            <div className="nt-actions"><TrialLink /><a className="bt-cta-text" href="#tender-plans">Тарифы <ArrowUpRight size={16} aria-hidden="true" /></a></div>
            <p className="nt-note">Индивидуальная настройка и семь дней полноценной работы.</p>
          </div>
          <BrandSketch name="tenderSieve" className="bt-editorial-sketch" />
        </section>

        <section className="nt-section" id="tender-audience">
          <h2>Кому подходит НейроТендеролог</h2>
          <div className="nt-audience">
            <dl className="nt-quality">
              {tenderAudience.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}
            </dl>
            <BrandSketch name="products" className="nt-audience-art" />
          </div>
        </section>

        <section className="nt-section" id="tender-coverage">
          <h2>Закупки под специфику вашего бизнеса</h2>
          <p className="nt-lead">Поиск по {tenderCoverage} площадкам и торговым секциям. ИИ сопоставляет содержание закупки с деятельностью, географией и ограничениями вашей компании.</p>
          <div className="nt-grid nt-two">
            <article className="nt-card nt-steel"><h3>Государственные закупки</h3><p>Закупки по 44-ФЗ и 223-ФЗ.</p></article>
            <article className="nt-card"><h3>Коммерческие закупки</h3><p>Тендеры частных компаний и корпоративных заказчиков.</p></article>
          </div>
          <p className="nt-platforms"><strong>Среди площадок</strong> {tenderPlatforms.join(", ")}.</p>
          <div className="nt-criteria">
            <h3>Индивидуальные критерии поиска</h3>
            <ul className="nt-list">
              {["Виды товаров, работ и услуг", "Регионы исполнения", "Стоимость закупки", "Ключевые слова и смысловые требования", "Исключаемые работы и заказчики", "Ограничения вашей компании"].map(item => <li key={item}>{item}</li>)}
            </ul>
            <p>Один профиль может объединять связанные работы. Например, проектирование, монтаж и обслуживание оборудования.</p>
          </div>
        </section>

        <section className="nt-section" id="tender-economics">
          <h2>Сколько времени занимает ручной просмотр {tenderCaseCounts.checked} закупок?</h2>
          <p className="nt-lead">Объём из рабочего реестра «НейроРешений» за {tenderCasePeriod}. Время на одну закупку для оценки: 3–5 минут.</p>
          <div className="nt-card nt-time">
            <p className="bt-display-number">17–29 часов</p>
            <p>Расчётный объём ручной работы. От {tenderDuration(reviewTimes[0])} до {tenderDuration(reviewTimes[1])}, или {tenderWorkdays(reviewTimes[0])}–{tenderWorkdays(reviewTimes[1])} рабочего дня при графике 8 часов.</p>
          </div>
          <div className="nt-comparison">
            <h3 id="nt-comparison-title">Сколько действий НейроТендеролог выполняет за вас?</h3>
            <table aria-labelledby="nt-comparison-title">
              <thead><tr><th scope="col">Самостоятельная работа</th><th scope="col">С НейроТендерологом</th></tr></thead>
              <tbody>{tenderComparison.map(([manual, automated]) => <tr key={manual}><td>{manual}</td><td>{automated}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="nt-lead">Высвобождённое время можно направить на оценку условий, подготовку заявок и переговоры.</p>
          <TenderCalculator action={<TrialLink />} />
        </section>

        <section className="nt-section" id="tender-process">
          <h2>Как работает НейроТендеролог</h2>
          <div className="nt-flow">
            <div className="nt-flow-start">
              {tenderStages.map(([title, detail]) => <div key={title}><h3>{title}</h3><p>{detail}</p></div>)}
              <BrandSketch name="tenderSieve" className="nt-flow-art" />
            </div>
            <ArrowDown className="nt-flow-arrow" aria-hidden="true" />
            <div className="nt-flow-branches">
              {[tenderCaseStatuses[1], tenderCaseStatuses[2], tenderCaseStatuses[0]].map(({ name, tone }) => (
                <div className="nt-card" key={tone}><h3>{name}</h3><p>{tenderStatusDetails[tone]}</p></div>
              ))}
            </div>
            <ArrowDown className="nt-flow-arrow" aria-hidden="true" />
            <div className="nt-flow-end nt-steel">
              <h3>Ежедневная статистика и пятничный Excel</h3>
              <p>Вы проверяете результаты и сообщаете номера закупок, по которым стоит уточнить критерии.</p>
            </div>
          </div>
        </section>

        <section className="nt-section" id="tender-results">
          <h2>Что получает ваша компания</h2>
          <div className="nt-grid nt-outcomes">
            {tenderResults.map(([title, detail], index) => {
              const Icon = outcomeIcons[index];
              return <article className={`nt-card ${index < 2 ? "nt-graphite" : index === 3 ? "nt-steel" : ""}`} key={title}>
                <Icon size={26} aria-hidden="true" /><h3>{title}</h3><p>{detail}</p>
              </article>;
            })}
          </div>
          <h3 className="nt-examples-title">От карточки до решения об участии</h3>
          <ol className="nt-steps nt-journey">
            {tenderWorkflow.map(([title, detail], index) => (
              <li key={title}>
                <div><h4>{title}</h4><p>{detail}</p></div>
                {index === 0 && <EvidenceCards examples={[tenderInterfaceEvidence[0]]} />}
              </li>
            ))}
          </ol>
        </section>

        <section className="nt-section" id="tender-evidence">
          <h2>Из {tenderCaseCounts.checked} закупок система выделила {tenderCaseCounts.selected + tenderCaseCounts.pending} для проверки человеком</h2>
          <p className="nt-lead">Два профиля «НейроРешений», ИИ-консалтинг и ИИ-разработка. Реестр за {tenderCasePeriod}.</p>
          <div className="nt-grid nt-flow-branches">
            {[tenderCaseStatuses[1], tenderCaseStatuses[2], tenderCaseStatuses[0]].map(({ name, value, tone }) => (
              <article className={`nt-card ${tone === "selected" ? "nt-graphite" : tone === "pending" ? "nt-steel" : ""}`} key={tone}>
                <p className="bt-display-number nt-status-number">{value}</p><h3>{name}</h3><p>{tenderStatusDetails[tone]}</p>
              </article>
            ))}
          </div>
          <p className="nt-lead">Все решения системы доступны для проверки. Каждую пятницу получатели в MAX получают Excel-реестр с результатами отбора и причинами исключения.</p>
          <div className="nt-card nt-proof nt-steel">
            <p className="bt-display-number nt-status-number">{tenderCasePrice(tenderCaseOpportunityValue)}</p>
            <p>Совокупная заявленная стоимость четырёх подходящих закупок с известной ценой. Это объём обнаруженных коммерческих возможностей.</p>
          </div>
          <Link className="bt-cta-text nt-inline" to={tenderCasePath}>Открыть полный кейс <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </section>

        <section className="nt-section" id="tender-exclusions">
          <h2>Почему система исключает закупки?</h2>
          <p className="nt-lead">ИИ сопоставляет предмет и условия закупки с видами деятельности, географией, стоимостью и ограничениями профиля. Слово «цифровой» встречается и в ИИ-проектах, и в закупках медицинского оборудования.</p>
          <dl className="nt-quality">
            {tenderExclusionExamples.map(([subject, reason]) => <div key={subject}><dt>{subject}</dt><dd>{reason}</dd></div>)}
          </dl>
        </section>

        <section className="nt-section" id="tender-quality">
          <h2>Экономьте время, сохраняя полный контроль</h2>
          <p className="nt-lead">{tenderReport}</p>
          <p className="nt-report-detail">Если обнаружите перспективную закупку среди исключённых, сообщите нам её номер. Мы проверим основание решения и при необходимости скорректируем критерии поиска.</p>
          <dl className="nt-quality">
            {quality.map(([label, detail]) => <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}
          </dl>
          <EvidenceCards examples={[tenderInterfaceEvidence[1]]} />
          <h3 className="nt-examples-title">Четыре листа пятничного реестра</h3>
          <EvidenceCards examples={tenderRegistryEvidence} />
        </section>

        <section className="nt-section" id="tender-plans">
          <h2>За {rubles(tenderTrial.price)} вы проверите, насколько НейроТендеролог полезен именно вашему бизнесу.</h2>
          <div className="nt-card nt-trial">
            <div>
              <h3>Индивидуальное тестирование</h3>
              <p className="bt-display-number nt-price">{rubles(tenderTrial.price)} <span>за {tenderTrial.days} дней</span></p>
              <p>После тестирования вы самостоятельно принимаете решение о подключении подписки.</p>
              <TrialLink />
            </div>
            <ul className="nt-list">
              {tenderTestIncludes.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <h3>Выберите удобный период подписки</h3>
          <div className="nt-grid nt-plans">
            {tenderPlans.map(plan => {
              const total = plan.monthly * plan.months;
              const discount = (tenderPlans[0].monthly - plan.monthly) * plan.months;
              return (
                <article className={`nt-card ${plan.months === 12 ? "nt-steel" : ""}`} key={plan.months}>
                  <h3>{plan.months} {plan.months === 3 ? "месяца" : "месяцев"}</h3>
                  <p className="bt-display-number nt-price">{rubles(plan.monthly)} <span>в месяц</span></p>
                  <p><strong>{rubles(total)}</strong> за весь период</p>
                  {discount > 0 && <p>Выгода {rubles(discount)}</p>}
                </article>
              );
            })}
          </div>
          <p className="nt-note">Выгода рассчитана от ставки {rubles(tenderPlans[0].monthly)} в месяц. Стоимость фиксируется на оплаченный период. Минимальный период подписки составляет три месяца.</p>
          <h3>Во все тарифы входит</h3>
          <ul className="nt-list">
            {["Ежедневный поиск по 400+ площадкам", "Один индивидуальный профиль", "Смысловой отбор с ИИ", "Углублённый разбор доступных документов по подходящим уникальным закупкам", "Доставка результатов в MAX или Telegram", "Подключение сотрудников компании", "Ежедневная статистика и пятничный Excel в MAX", "Корректировка критериев и техническая поддержка"].map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section className="nt-section" id="tender-onboarding">
          <h2>Как подключиться</h2>
          <ol className="nt-steps">
            {onboarding.map(([title, detail]) => <li key={title}><div><h3>{title}</h3><p>{detail}</p></div></li>)}
          </ol>
          <p>{tenderTestEnd}</p>
        </section>

        <section className="nt-section bt-faq bt-faq-embedded" id="tender-faq">
          <div className="bt-faq-layout">
            <h2 className="bt-faq-heading">Частые вопросы</h2>
            <div className="bt-faq-body">
              {tenderFaq.map(group => <TenderFaqGroup key={group.title} {...group} />)}
            </div>
          </div>
        </section>

        <TenderTrialForm />
        <nav className="nt-related" aria-label="Связанные разделы">
          <Link to="/products">Программные продукты</Link>
          <Link to="/pricing">Цены и условия подключения</Link>
          <Link to="/services/automation">Комплексная автоматизация</Link>
        </nav>
      </main>
      <Footer showContact={false} />
    </PageTransition>
  );
}
