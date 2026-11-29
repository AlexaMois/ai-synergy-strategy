import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import BrandSketch from "@/components/BrandSketch";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import PillButton from "@/components/PillButton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { rubles, tenderCoverage, tenderEconomics, tenderFaq, tenderPlans, tenderPlatforms, tenderReport, tenderResults, tenderSetupDeadline, tenderStages, tenderTrial } from "@/data/tenderCommercial";
import { tenderCaseCounts, tenderCasePath, tenderCasePeriod, tenderCaseResultText } from "@/data/tenderCase";
import TenderCalculator from "./TenderCalculator";
import TenderTrialForm, { tenderTrialAction } from "./TenderTrialForm";
import "./tender-commercial.css";

const resultExamples = [
  { file: "tender-card", title: "Карточка закупки", description: "Предмет, цена, срок, ссылки и предварительное объяснение ИИ, почему закупка подходит.", width: 1250, height: 1250 },
  { file: "daily-summary", title: "Дневная сводка", description: "Результаты поиска по каждому профилю и закупки, которые ждут решения специалиста.", width: 1250, height: 1250 },
  { file: "weekly-summary", title: "Excel: итоги недели", description: "Общий итог отбора и разбивка по направлениям поиска.", width: 1250, height: 938 },
  { file: "selected-tenders", title: "Excel: подходящие закупки", description: "Сроки подачи заявок и пояснения, почему закупки вошли в подборку.", width: 1250, height: 938 },
] as const;
const onboarding = [
  ["Оставьте заявку", "Укажите компанию, телефон и удобный мессенджер."],
  ["Заполните анкету и оплатите тест", "Расскажите о компании и закупках, которые хотите получать."],
  ["Согласуйте профиль", "Проверим настройки и запустим поиск " + tenderSetupDeadline + "."],
  ["Оцените подборку за семь дней", "Проверяйте карточки, ежедневные итоги и спорные закупки."],
  ["Выберите подписку", "Если формат подходит, согласуйте один из трёх периодов."],
] as const;

const quality = [
  ["Ежедневная статистика", "Сверяйте объём поиска и результаты отбора."],
  ["Excel-сверка", "По пятницам проверяйте итоги недели, статусы актуальных закупок и причины отсева."],
  ["Оценка в мессенджере", "Отмечайте подходящие и спорные предложения."],
  ["Разбор исключений", "Передайте номер закупки для проверки причины отсева."],
  ["Настройка профиля", "Уточняйте критерии по результатам проверки."],
  ["Контроль обработки", "При сбое команда проверяет статус операции и возможность повторной обработки."],
  ["Исключение дублей", "Закупки с тем же номером исключаются из повторной рассылки в пределах компании."],
] as const;

const caseEstimate = tenderEconomics(600, tenderCaseCounts.excluded, 2, 0);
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
    description: "Поиск и первичный отбор закупок по профилю компании с доставкой в MAX или Telegram.",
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

export default function TenderServicePage() {
  return (
    <PageTransition>
      <Helmet><script type="application/ld+json">{JSON.stringify(schema)}</script></Helmet>
      <PageBreadcrumbs currentPage="НейроТендеролог" parentPages={[{ label: "Услуги", href: "/services" }]} />
      <main className="nt-page container mx-auto max-w-7xl px-4">
        <section className="nt-section nt-hero">
          <div>
            <p className="nt-kicker">Программный продукт для бизнеса</p>
            <h1>НейроТендеролог</h1>
            <h2>Подходящие вашему бизнесу закупки каждый день</h2>
            <p className="nt-lead">НейроТендеролог анализирует государственные и коммерческие закупки, отбирает предложения по профилю вашей компании и отправляет их в MAX или Telegram.</p>
            <dl className="nt-metrics">
              <div><dt className="bt-display-number">{tenderCoverage}</dt><dd>Закупочных площадок</dd></div>
              <div><dt className="bt-display-number">{tenderTrial.days} дней</dt><dd>Тестирования</dd></div>
              <div><dt className="bt-display-number">{rubles(tenderTrial.price)}</dt><dd>Стоимость теста</dd></div>
            </dl>
            <div className="nt-actions"><TrialLink /><a className="bt-cta-text" href="#tender-plans">Тарифы <ArrowUpRight size={16} aria-hidden="true" /></a></div>
            <p className="nt-note">Индивидуальная настройка одного профиля включена.</p>
          </div>
          <BrandSketch name="tenderSieve" className="bt-editorial-sketch" />
        </section>

        <section className="nt-section" id="tender-coverage">
          <h2>Закупки под специфику вашего бизнеса</h2>
          <p className="nt-lead">Поиск по {tenderCoverage} площадкам и торговым секциям. ИИ сопоставляет содержание закупки с деятельностью, географией и ограничениями вашей компании.</p>
          <div className="nt-grid nt-two">
            <article className="nt-card nt-blue"><h3>Государственные закупки</h3><p>Закупки по 44-ФЗ и 223-ФЗ.</p></article>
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

        <section className="nt-section" id="tender-process">
          <h2>Как работает НейроТендеролог</h2>
          <ol className="nt-steps">
            {tenderStages.map(([title, detail]) => <li key={title}><div><h3>{title}</h3><p>{detail}</p></div></li>)}
          </ol>
        </section>

        <section className="nt-section" id="tender-results">
          <h2>Что получает ваша компания</h2>
          <div className="nt-grid nt-two nt-outcomes">
            {tenderResults.map(([title, detail]) => <article className="nt-card" key={title}><h3>{title}</h3><p>{detail}</p></article>)}
          </div>
          <h3 className="nt-examples-title">Как выглядят результаты</h3>
          <div className="nt-grid nt-two nt-examples">
            {resultExamples.map(({ file, title, description, width, height }) => {
              const src = "/neurotenderolog/examples/" + file + ".webp";
              return (
                <figure className="nt-card nt-example" key={file}>
                  <figcaption><strong>{title}</strong><p>{description}</p></figcaption>
                  <a href={src} target="_blank" rel="noopener" aria-label={`Открыть изображение «${title}» в новой вкладке`}>
                    <img src={src} alt={title} width={width} height={height} loading="lazy" />
                    <span>Увеличить <ArrowUpRight size={16} aria-hidden="true" /></span>
                  </a>
                </figure>
              );
            })}
          </div>
          <figure className="nt-card nt-blue nt-excel-example" aria-labelledby="nt-excel-title">
            <h3 id="nt-excel-title">Фрагмент рабочего Excel-отчёта</h3>
            <dl className="nt-metrics">
              <div><dt className="bt-display-number">{tenderCaseCounts.checked}</dt><dd>Проверено закупок</dd></div>
              <div><dt className="bt-display-number">{tenderCaseCounts.excluded}</dt><dd>Исключено по профилям</dd></div>
              <div><dt className="bt-display-number">{tenderCaseCounts.selected}</dt><dd>Подходит</dd></div>
            </dl>
            <figcaption>Отчёт «НейроРешений» за {tenderCasePeriod}. Ещё {tenderCaseCounts.pending} закупки требовали решения специалиста. В полном реестре указаны причины отбора и отсева.</figcaption>
          </figure>
        </section>

        <section className="nt-section" id="tender-economics">
          <h2>Сколько рабочего времени можно высвободить?</h2>
          <p className="nt-lead">За {tenderCasePeriod} сервис исключил {tenderCaseCounts.excluded} закупку. При двух минутах на просмотр и стоимости часа 600 ₽ получаем расчётную оценку по двум профилям.</p>
          <dl className="nt-metrics nt-cost-metrics">
            <div><dt className="bt-display-number">{tenderCaseCounts.excluded}</dt><dd>Исключено закупок</dd></div>
            <div><dt className="bt-display-number">{Math.floor(caseEstimate.minutes / 60)} ч {caseEstimate.minutes % 60} мин</dt><dd>Расчётное время</dd></div>
            <div><dt className="bt-display-number">{rubles(caseEstimate.value)}</dt><dd>Стоимость этого времени</dd></div>
            <div><dt className="bt-display-number">≈ 6 ч</dt><dd>Эквивалент месячной подписки {rubles(tenderPlans[0].monthly)} при ставке 600 ₽/ч</dd></div>
          </dl>
          <TenderCalculator />
        </section>

        <section className="nt-section" id="tender-evidence">
          <h2>Как НейроТендеролог работает на реальных закупках</h2>
          <div className="nt-card nt-proof">
            <h3>{tenderCaseResultText}</h3>
            <p>Данные по двум профилям «НейроРешений» за {tenderCasePeriod}. В кейсе показаны причины отсева и примеры найденных предложений.</p>
          </div>
          <Link className="bt-cta-text nt-inline" to={tenderCasePath}>Открыть полный кейс <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </section>

        <section className="nt-section" id="tender-quality">
          <h2>Вы контролируете качество поиска</h2>
          <dl className="nt-quality">
            {quality.map(([label, detail]) => <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}
          </dl>
          <p className="nt-report-detail">{tenderReport}</p>
          <p className="nt-card nt-blue">Нашли перспективную закупку среди исключённых? Сообщите её номер. Проверим причину отсева и уточним критерии, если они расходятся с согласованным профилем.</p>
        </section>

        <section className="nt-section" id="tender-plans">
          <h2>Выберите удобный период подписки</h2>
          <div className="nt-card nt-trial">
            <div>
              <h3>Индивидуальное тестирование</h3>
              <p className="bt-display-number nt-price">{rubles(tenderTrial.price)} <span>за {tenderTrial.days} дней</span></p>
              <p>Отдельный оплачиваемый этап перед подключением подписки.</p>
              <TrialLink />
            </div>
            <ul className="nt-list">
              {["Настройка одного профиля", "Семь дней работы после запуска", "Смысловой отбор закупок", "Разбор доступных документов по подходящим закупкам", "Корректировка критериев", "Итоговая сводка"].map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="nt-grid nt-plans">
            {tenderPlans.map(plan => {
              const total = plan.monthly * plan.months;
              const discount = (tenderPlans[0].monthly - plan.monthly) * plan.months;
              return (
                <article className="nt-card" key={plan.months}>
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
          <p>Семь дней тестирования отсчитываются с запуска поиска. При своевременной оплате основная подписка начинается на следующий день после окончания теста.</p>
        </section>

        <section className="nt-section bt-faq bt-faq-embedded" id="tender-faq">
          <div className="bt-faq-layout">
            <h2 className="bt-faq-heading">Частые вопросы</h2>
            <div className="bt-faq-body">
              {tenderFaq.map(({ title, items }) => (
                <section className="nt-faq-group" key={title}>
                  <h3>{title}</h3>
                  <Accordion type="single" collapsible className="bt-faq-list">
                    {items.map(({ question, answer }) => (
                      <AccordionItem key={question} value={question} className="bt-faq-item">
                        <AccordionTrigger className="bt-faq-trigger">{question}</AccordionTrigger>
                        <AccordionContent className="bt-faq-answer">{answer}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </section>
              ))}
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
