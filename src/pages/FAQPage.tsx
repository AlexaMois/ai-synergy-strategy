import { hermesPriceSummary, licenseBoundaries, licenseCadence, licenseException, licensePriceSummary, operatingTerms } from "@/data/commercialTerms";
import { useEffect, useState, useMemo } from "react";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import { useLocation } from "react-router-dom";
import { Compass, Wallet, Map, GraduationCap, LifeBuoy, Search, X, Shield, FileSearch } from "lucide-react";
import { Link } from "react-router-dom";

import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import Footer from "@/components/Footer";
import PillButton from "@/components/PillButton";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { tenderFaq } from "@/data/tenderCommercial";
import { tenderProductPath } from "@/data/tenderCase";
import { cn } from "@/lib/utils";
import { getBreadcrumbs } from "@/utils/breadcrumbSchema";
import { trackCTAClick } from "@/utils/analytics";

interface FAQItem {
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
}

interface FAQCategory {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  questions: FAQItem[];
}

const faqCategories: FAQCategory[] = [
  {
    id: "start",
    title: "С чего начать",
    icon: Compass,
    questions: [
      {
        question: "Как понять, какой формат мне подходит?",
        answer: "Выберите продукт для регулярной работы, ИИ-агент для одной повторяющейся задачи, «Гермес» или индивидуального ИИ-агента для согласованного сценария. Комплексная автоматизация объединяет процессы и системы. Бесплатная проверка, экспертная консультация и аудит доступны для уточнения задачи.",
        links: [
          { label: "Подобрать формат работы", href: "/start" },
          { label: "Все услуги", href: "/services" },
        ],
      },
      {
        question: "Можно начать с короткого разбора?",
        answer: "Да. Бесплатная проверка бизнес-процесса доступна самостоятельно. Экспертная консультация за 8 000 ₽ охватывает один процесс и длится до часа. Для других городов доступен онлайн-формат, в Красноярске выезжаем на место. По итогам выдаём краткое письменное заключение. Стоимость полностью засчитывается в оплату последующего проекта автоматизации.",
        links: [{ label: "Подобрать формат работы", href: "/start" }],
      },
      {
        question: "Как уточнить задачу перед началом проекта?",
        answer: "Начните с бесплатной проверки процесса или экспертной консультации. Определим, какие операции требуют внимания и какой следующий шаг даст измеримый результат.",
        links: [{ label: "Подобрать формат работы", href: "/start" }],
      },
      {
        question: "Какие результаты автоматизации уже получены на практике?",
        answer: "В проекте цифровизации АкТрансСервиса сохранено 1,7 млн ₽ за квартал. Крайпотребсоюз предотвратил 1,3 млн ₽ капитальных расходов на серверы. В Грузовом Экспрессе команда из трёх менеджеров экономит 9–12 часов в неделю на обработке заявок, потери заявок после внедрения составили 0%. Это результаты конкретных проектов; эффект для новой компании рассчитываем по её исходным показателям.",
        links: [{ label: "АкТрансСервис", href: "/cases/aktransservice/" }, { label: "Крайпотребсоюз", href: "/cases/kraypotrebsoyuz/" }, { label: "Грузовой Экспресс", href: "/cases/cargo-express/" }],
      },
      {
        question: "Можно сразу заказать внедрение?",
        answer: "Да, если задача уже понятна, есть процесс для цифровизации и ясно, какой результат нужен. Для уточнения объёма доступны бесплатная проверка бизнес-процесса, экспертная консультация и комплексный аудит.",
        links: [{ label: "Все услуги", href: "/services" }],
      }
    ]
  },
  {
    id: "pricing",
    title: "Форматы и цены",
    icon: Wallet,
    questions: [
      {
        question: "Сколько стоит работа?",
        answer: `Готовые ИИ-агенты: внедрение от 25 000 ₽, ежемесячная лицензия ${licensePriceSummary} ₽. ${licenseCadence} ${licenseException} ${hermesPriceSummary}. Модели, инфраструктура и внешние сервисы оплачиваются отдельно. Комплексная автоматизация бизнеса от 260 000 ₽, разовая адаптация по объёму работ. Экспертная консультация 8 000 ₽, комплексный аудит от 116 000 ₽. Корпоративное обучение за группу: компактная программа от 68 000 ₽, практическая 120 000 ₽, персонализированная 160 000 ₽. У НейроТендеролога тест на семь дней стоит 1 590 ₽. Стоимость корпоративного портала знаний согласуем по задаче.`,
        links: [{"label": "Цены и лицензии", "href": "/pricing"}],
      },
      {
        question: "От чего зависит итоговая стоимость?",
        answer: "Итоговая стоимость зависит от масштаба компании, количества процессов, объёма данных, уровня интеграций, количества участников и глубины сопровождения.",
        links: [{ label: "Полный прайс", href: "/pricing" }],
      },
      {
        question: "Можно заказать только одну услугу?",
        answer: "Да. Выберите самостоятельное предложение по задаче. Бесплатная проверка, экспертная консультация и аудит могут стать входом в проект автоматизации.",
        links: [{ label: "Все услуги", href: "/services" }],
      },
      {
        question: "Можно оплачивать поэтапно?",
        answer: "По договору-оферте базовый порядок оплаты 80/20. Этапы индивидуального проекта согласуются в договоре или счёте."
      }
    ]
  },
  {
    id: "neurotenderolog",
    title: "НейроТендеролог",
    icon: FileSearch,
    questions: tenderFaq.flatMap(({ items }) => items.filter(({ question }) => [
      "Кому подходит НейроТендеролог?",
      "Где находятся документы закупки?",
      "Как получить углублённый анализ закупки?",
      "Можно ли получать пятничный Excel в Telegram?",
      "Что происходит после семи дней тестирования?",
    ].includes(question))).map(item => ({
      ...item,
      links: [{ label: "НейроТендеролог: все вопросы", href: tenderProductPath + "#tender-faq" }],
    })),
  },
  {
    id: "strategy",
    title: "Проверка бизнес-процесса, консультация и аудит",
    icon: Map,
    questions: [
      {
        question: "Чем бесплатная проверка отличается от экспертной консультации?",
        answer: "Бесплатная проверка формирует предварительный результат по вашим ответам. На экспертной консультации вместе разбираем один процесс онлайн или на выезде в Красноярске и готовим письменное заключение."
      },
      {
        question: "Когда нужен комплексный аудит?",
        answer: "Комплексный аудит подходит для подробного разбора компании: процессов, данных, документов, текущих инструментов, рисков и готовности к внедрению.",
        links: [{"label": "Бесплатная проверка бизнес-процесса", "href": "/start"}, {"label": "Комплексный аудит", "href": "/services/digital-audit"}],
      },
      {
        question: "Что я получу после аудита?",
        answer: "Вы получите карту процессов и потерь, приоритеты, рекомендуемые решения, предварительную экономику и дорожную карту на 90 дней с этапами, ответственными и критериями результата."
      },
      {
        question: "Что входит в комплексный аудит?",
        answer: "В аудит входят интервью с руководителями и ключевыми сотрудниками, анализ процессов, документов, данных, текущих инструментов, точек потерь, рисков и подготовка дорожной карты на 90 дней."
      }
    ]
  },
  {
    id: "learning",
    title: "Обучение, внедрение и разработка",
    icon: GraduationCap,
    questions: [
      {
        question: "Когда подходит авторская программа «Цифровые инструменты для бизнеса»?",
        answer: "Программа подходит, когда сотрудники используют цифровые инструменты по-разному, тратят много времени на документы, поиск информации, отчёты и тексты, а руководителю нужен единый стандарт работы команды.",
        links: [{"label": "Корпоративная программа", "href": "/services/digital-tools-program"}, {"label": "Условия ДПО", "href": "/expert#dpo"}],
      },
      {
        question: "Что даёт обучение сотрудникам?",
        answer: "Сотрудники учатся применять цифровые инструменты в реальных рабочих задачах: готовить документы, искать информацию, формулировать запросы, работать с источниками и видеть процессы, которые можно упростить."
      },
      {
        question: "Можно заказать доработку действующей системы?",
        answer: "Да. Согласуем разовую адаптацию сценариев, интеграций, навыков, источников данных или правил. На приёмке проверим изменённый сценарий и передадим обновлённые инструкции.",
        links: [{ label: "Адаптация и развитие систем", href: "/services/automation#adaptation" }],
      },
      {
        question: "Когда нужен индивидуальный проект автоматизации?",
        answer: "Индивидуальный проект подходит, когда требуется связать несколько процессов, сотрудников и систем или создать инструмент под специальные требования. Состав и критерии приёмки согласуем до начала работ."
      },
      {
        question: "Когда нужна разработка цифрового решения?",
        answer: "Индивидуальная разработка подходит, когда у компании свои правила, данные или интеграции и требуется отдельный инструмент. Для типовой операции сначала посмотрите готовых агентов.",
        links: [{"label": "Проектирование и разработка", "href": "/services/digital-solution-design"}, {"label": "Готовые ИИ-агенты", "href": "/mini-agents"}],
      }
    ]
  },
  {
    id: "technical-obligations",
    title: "Эксплуатация и результат",
    icon: LifeBuoy,
    questions: [
      {
        question: "Какие технические обязательства действуют после запуска?",
        answer: `${operatingTerms} Состав тарифов указан в перечне цен. ${licenseBoundaries}`,
        links: [{"label": "Лицензии и стоимость", "href": "/pricing"}, {"label": "Договор-оферта", "href": "/legal/terms"}],
      },
      {
        question: "Сколько длится внедрение?",
        answer: "Срок зависит от задачи, масштаба компании и готовности процессов. Небольшие внедрения могут занимать несколько недель, более сложные проекты требуют поэтапной работы.",
        links: [{"label": "Этапы проектной автоматизации", "href": "/services/automation"}],
      },
      {
        question: "Как понять, что результат достигнут?",
        answer: "До начала работ согласуем ожидаемый бизнес-результат: сокращение ручной нагрузки, времени обработки, ошибок или улучшение контроля. Фиксируем исходные показатели и критерии приёмки. После внедрения сравниваем результат с исходным состоянием",
        links: [{"label": "Проектирование и приёмка", "href": "/services/digital-solution-design"}],
      },
      {
        question: "Что происходит после завершения проекта?",
        answer: "После запуска действуют согласованные договорные обязательства. Новые сценарии и развитие системы оформляются отдельным объёмом работ.",
        links: [{ label: "Все услуги", href: "/services" }],
      }
    ]
  },
  {
    id: "security-format",
    title: "Безопасность и формат работы",
    icon: Shield,
    questions: [
      {
        question: "Как защищены данные компании в работе?",
        answer: "До старта подписывается соглашение о конфиденциальности. Документы и данные обсуждаются только в согласованных каналах, доступ ограничивается ролями, чувствительные данные при необходимости обезличиваются. Сами цифровые решения проектируются с учётом ограничений компании: можно использовать только разрешённые сервисы, локальные модели или закрытый контур.",
        links: [{"label": "Обсудить требования к данным", "href": "/services/digital-solution-design"}],
      },
      {
        question: "Какие данные нужны для старта?",
        answer: "Для бесплатной проверки бизнес-процесса достаточно описания процесса и задачи. Для комплексного аудита и разработки понадобятся примеры документов, выгрузки из систем, описание ролей и доступов. Состав данных всегда согласовывается заранее.",
        links: [{ label: "Подобрать формат работы", href: "/start" }],
      },
      {
        question: "Как подключаете решение к уже используемым системам?",
        answer: "Сначала проверяем доступный способ обмена: выгрузки, интерфейсы систем и права доступа. Затем согласуем, какие данные передаются и кто проверяет исключения.",
        links: [{"label": "Комплексная автоматизация", "href": "/services/automation"}],
      },
      {
        question: "Кому принадлежат права на результат разработки?",
        answer: "По п. 8.1 оферты исключительные права на авторскую методологию, фреймворки, обучающие программы, шаблоны, повторно используемые компоненты и иные результаты, разработанные Исполнителем вне конкретного заказа, принадлежат Исполнителю. По п. 8.2 Заказчик по умолчанию получает неисключительное право использования результатов в рамках своей деятельности. Передача исключительных прав на конкретный результат оформляется отдельным соглашением и оплачивается дополнительно.",
        links: [{"label": "Договор-оферта", "href": "/legal/terms"}],
      },
      {
        question: "Что с персональными данными и 152-ФЗ?",
        answer: "Решения проектируются с учётом 152-ФЗ. Где это применимо – используются локальные модели, шифрование каналов, ограниченный доступ и хранение данных в инфраструктуре компании."
      },
      {
        question: "Работа проходит онлайн или офлайн?",
        answer: "По умолчанию работа идёт онлайн: видеовстречи, переписка, общий рабочий канал и доступ к материалам через документы и таблицы. Очные встречи возможны в Красноярске и по договорённости в других городах – обычно для собственников и крупных проектов."
      },
      {
        question: "Где территориально вы работаете?",
        answer: "Базируюсь в Красноярске, работаю с компаниями по всей России и СНГ. В начале работы согласуем часовые пояса и формат общения, чтобы проводить встречи и проверять результат из любого региона."
      }
    ]
  }
];

// Flatten all questions for Schema.org
const allQuestions = faqCategories.flatMap(cat => cat.questions);

const obligationsId = "technical-obligations";

const FAQPage = () => {
  const { hash, key } = useLocation();
  const opensObligations = hash === `#${obligationsId}`;
  const [activeCategory, setActiveCategory] = useState(opensObligations ? obligationsId : "start");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (opensObligations) {
      setActiveCategory(obligationsId);
      setSearchQuery("");
    }
  }, [opensObligations, key]);

  const scrollToContact = () => {
    trackCTAClick({ location: 'faq' });
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filter questions based on search query
  const filteredQuestions = useMemo(() => {
    if (!searchQuery.trim()) return null;
    
    const query = searchQuery.toLowerCase();
    const results: { category: FAQCategory; question: FAQItem }[] = [];
    
    faqCategories.forEach(category => {
      category.questions.forEach(q => {
        if (q.question.toLowerCase().includes(query) || q.answer.toLowerCase().includes(query)) {
          results.push({ category, question: q });
        }
      });
    });
    
    return results;
  }, [searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": allQuestions.map(q => ({
      "@type": "Question",
      "name": q.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": q.answer
      }
    }))
  };

  const activeData = faqCategories.find(cat => cat.id === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>FAQ по цифровому развитию бизнеса — Александра Моисеева, НейроРешения</title>
        <meta 
          name="description" 
          content="Ответы на вопросы о продуктах, ИИ-агентах, лицензиях, автоматизации, консультациях, проверке бизнес-процесса и обучении." 
        />
        <meta name="keywords" content="частые вопросы цифровое развитие бизнеса, стоимость цифровизации, сроки внедрения, безопасность данных, обучение цифровым инструментам, аудит компании" />
        <link rel="canonical" href="https://aleksamois.ru/faq/" />
        <meta property="og:title" content="FAQ по цифровому развитию бизнеса — Александра Моисеева, НейроРешения" />
        <meta property="og:description" content="Ответы на вопросы о продуктах, ИИ-агентах, лицензиях, автоматизации, консультациях, проверке бизнес-процесса и обучении." />
        <meta property="og:url" content="https://aleksamois.ru/faq" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(getBreadcrumbs.faq())}
        </script>
      </Helmet>

      

      <PageBreadcrumbs currentPage="частые вопросы" />
      <main className="pb-16">
        <div className="container mx-auto px-4">

          {/* Hero Section */}
          <section className="text-left mb-8 mt-4">
            <h1 className="text-3xl md:text-4xl lg:text-5xl text-foreground mb-4">
              <span className="font-bold">Частые вопросы</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Ответы на вопросы о продуктах, ИИ-агентах, лицензиях, автоматизации, консультациях, проверке бизнес-процесса и обучении.
            </p>
          </section>

          {/* Search */}
          <section className="max-w-xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Поиск по вопросам..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-10 py-6 text-base bg-card border-border"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            {isSearching && (
              <p className="text-sm text-muted-foreground mt-2 text-center">
                {filteredQuestions?.length === 0 
                  ? "Ничего не найдено" 
                  : `Найдено: ${filteredQuestions?.length}`}
              </p>
            )}
          </section>

          {/* Category Tabs - hidden when searching */}
          {!isSearching && (
            <section className="mb-8">
              <div className="bt-faq-categories flex flex-wrap justify-start gap-2 pb-4">
                {faqCategories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={activeCategory === category.id}
                      onClick={() => setActiveCategory(category.id)}
                      className={cn(
                        "flex min-h-11 max-w-full items-center gap-2 rounded-full border border-transparent px-4 py-2 text-left text-sm font-medium transition-colors",
                        activeCategory === category.id
                          ? "shadow-sm"
                          : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{category.title}</span>
                      <span className="shrink-0 text-xs">({category.questions.length})</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* FAQ Accordion */}
          <section className="bt-faq bt-faq-results mb-16">
            <div className="bt-faq-layout">
              <h2 className="bt-faq-heading">{isSearching ? "Результаты поиска" : activeData?.title}</h2>
              <div className="bt-faq-body">
            {isSearching ? (
              // Search results
              filteredQuestions && filteredQuestions.length > 0 && (
                <Accordion type="single" collapsible className="bt-faq-list">
                  {filteredQuestions.map((item, index) => {
                    const Icon = item.category.icon;
                    return (
                      <AccordionItem
                        key={`search-${index}`}
                        value={`item-${index}`}
                        className="bt-faq-item"
                      >
                        <AccordionTrigger className="bt-faq-trigger">
                          <div className="flex flex-col gap-1 pr-4">
                            <span className="font-medium text-foreground">
                              {item.question.question}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Icon className="h-3 w-3" />
                              {item.category.title}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="bt-faq-answer">
                          <p>{item.question.answer}</p>
                          {item.question.links && item.question.links.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-3">
                              {item.question.links.map((l) => (
                                <Link key={l.href} to={l.href} className="text-primary hover:underline font-medium">
                                  {l.label} →
                                </Link>
                              ))}
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              )
            ) : (
              // Category view
              activeData && (
                <Accordion
                  key={`${activeCategory}-${key}`}
                  type="single"
                  collapsible
                  defaultValue={opensObligations && activeCategory === obligationsId ? "item-0" : undefined}
                  className="bt-faq-list"
                >
                  {activeData.questions.map((item, index) => (
                    <AccordionItem
                      key={`${activeCategory}-${index}`}
                      id={activeCategory === obligationsId && index === 0 ? obligationsId : undefined}
                      value={`item-${index}`}
                      className="bt-faq-item"
                    >
                      <AccordionTrigger className="bt-faq-trigger">
                        <span className="font-medium text-foreground pr-4">
                          {item.question}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="bt-faq-answer">
                        <p>{item.answer}</p>
                        {item.links && item.links.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-3">
                            {item.links.map((l) => (
                              <Link key={l.href} to={l.href} className="text-primary hover:underline font-medium">
                                {l.label} →
                              </Link>
                            ))}
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )
            )}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="text-center py-12 bg-muted/30 rounded-2xl mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4 leading-[1.05]">
              Остались вопросы?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Начните с каталога решений или бесплатной проверки процесса. Выберите подходящий результат и формат работы.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <PillButton
                size="lg"
                variant="dark"
                to="/start"
              >
                Подобрать формат работы
              </PillButton>
              <PillButton
                size="lg"
                variant="outline-dark"
                to="/services"
              >
                Посмотреть услуги
              </PillButton>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQPage;
