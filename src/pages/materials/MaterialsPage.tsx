import BrandSketch from "@/components/BrandSketch";

import Footer from "@/components/Footer";
import Partners from "@/components/Partners";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { FileText, BookOpen, ArrowRight } from "lucide-react";

const MaterialsPage = () => {
  return (
    <PageTransition>
      <Helmet>
        <title>Материалы о цифровизации, ИИ и автоматизации</title>
        <meta name="description" content="Практические материалы о цифровизации бизнеса, автоматизации процессов, внедрении ИИ, работе с данными и управлении изменениями." />
        <meta name="keywords" content="материалы по ИИ, списки для проверки, статьи по искусственному интеллекту, внедрение" />
        <link rel="canonical" href="https://aleksamois.ru/materials/" />
        <meta property="og:title" content="Материалы о цифровизации, ИИ и автоматизации" />
        <meta property="og:description" content="Практические материалы о цифровизации бизнеса, автоматизации процессов, внедрении ИИ, работе с данными и управлении изменениями." />
        <meta property="og:url" content="https://aleksamois.ru/materials/" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png" />
      </Helmet>
      <div className="min-h-screen bg-background">
        
        <PageBreadcrumbs currentPage="Материалы" />
        
        <main>
          {/* Hero Section */}
          <section className="py-6 md:py-8">
            <div className="container mx-auto px-4 max-w-7xl text-left bt-sketch-layout">
              <div>
                <h1 className="text-[28px] sm:text-[32px] md:text-[40px] font-semibold text-foreground leading-tight mb-6">
                  Материалы
                </h1>
                <p className="text-lg text-muted-foreground max-w-3xl">
                  Выберите материал по задаче: автоматизация процессов, ИИ-агенты, корпоративные знания, выбор технологий, экономика внедрения или обучение сотрудников.
                </p>
              </div>
              <BrandSketch name="products" tone="graphite" className="bt-editorial-sketch"/>

            </div>
          </section>

          {/* Navigation Cards */}
          <section className="py-10 md:py-16 bg-muted">
            <div className="container mx-auto px-4 max-w-4xl">
              <div className="bt-card-grid bt-materials-grid">
                <Link
                  to="/materials/checklist-30"
                  className="bg-card rounded-2xl p-8 shadow-soft border border-border hover:shadow-card hover:border-primary/20 transition-all group"
                >
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                    Ресурсы
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    30 вопросов для проверки ИИ-ассистента по корпоративной базе знаний
                  </p>
                  <div className="flex items-center text-primary font-medium">
                    Открыть чек-лист
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </Link>

                <Link
                  to="/materials/blog"
                  className="bg-card rounded-2xl p-8 shadow-soft border border-border hover:shadow-card hover:border-primary/20 transition-all group"
                >
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                    Блог
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Статьи о практике внедрения ИИ, разборы кейсов, тренды и инсайты
                  </p>
                  <div className="flex items-center text-primary font-medium">
                    Читать блог
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </Link>
              </div>
            </div>
          </section>

          <div className="container mx-auto max-w-4xl px-4 py-5">
            <p className="text-muted-foreground">Практические инструкции: <Link to="/materials/hermes-guide/" className="text-primary-dark underline underline-offset-4">установка ИИ-агента «Гермес»</Link>, <Link to="/materials/plaud-guide" className="text-primary-dark underline underline-offset-4">инструкция PLAUD Note</Link>. Пример применения ИИ для личных задач: <Link to="/neurostylist" className="text-primary-dark underline underline-offset-4">НейроСтилист</Link>.</p>
            <p className="mt-2 text-muted-foreground">Рабочая задача уже определена? <Link to="/services" className="text-primary-dark underline underline-offset-4">Выберите решение</Link> или <Link to="/start" className="text-primary-dark underline underline-offset-4">проверьте один процесс</Link>.</p>
          </div>
          <Partners />
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default MaterialsPage;
