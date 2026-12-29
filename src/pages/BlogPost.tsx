import { useParams, Link, Navigate } from "react-router-dom";
import { useState, useMemo } from "react";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";

import Footer from "@/components/Footer";
import Partners from "@/components/Partners";
import PhotoLightbox from "@/components/PhotoLightbox";

import PillButton from "@/components/PillButton";
import FAQTeaser from "@/components/FAQTeaser";
import { Calendar, Clock, ArrowLeft, ArrowRight, Quote, CheckCircle2 } from "lucide-react";
import { getBlogPostBySlug, getRelatedPosts, type BlogImage, type BlogRichBlock } from "@/data/blogPosts";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import { trackCTAClick } from "@/utils/analytics";

const BlogPostImageCompact = ({ image, onClick }: { image: BlogImage; onClick?: () => void }) => (
  <figure className="m-0">
    <img
      src={image.src}
      alt={image.alt}
      className="w-full rounded-xl shadow-soft cursor-pointer hover:shadow-card transition-shadow duration-300"
      onClick={onClick}
      data-bt-gallery-trigger={onClick ? true : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={event => { if (onClick && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onClick(); } }}
      loading="lazy"
    />
    <figcaption className="text-xs text-muted-foreground mt-2 text-center italic">
      {image.alt}
    </figcaption>
  </figure>
);

const BlogRichContent = ({ blocks }: { blocks: BlogRichBlock[] }) => (
  <div className="space-y-4">
    {blocks.map((block, index) => {
      switch (block.kind) {
        case "paragraph":
          return <p key={index} className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">{block.text}</p>;
        case "bold":
          return <p key={index} className="text-lg text-foreground leading-relaxed"><strong>{block.text}</strong></p>;
        case "heading":
          return <h3 key={index} className="text-foreground font-semibold">{block.text}</h3>;
        case "list":
          return <ul key={index} className="list-disc pl-6 space-y-2 text-base text-muted-foreground">{block.items?.map((item, i) => <li key={i}>{item}</li>)}</ul>;
        case "ordered":
          return <ol key={index} className="list-decimal pl-6 space-y-2 text-base text-muted-foreground">{block.items?.map((item, i) => <li key={i}>{item}</li>)}</ol>;
        case "table":
          return <div key={index} className="w-full overflow-x-auto rounded-xl border border-border">
            <table className="w-full table-fixed text-left text-sm sm:text-base text-[#212121] bg-white break-words my-0">
              <thead className="bg-[#212121] text-white"><tr>{block.rows?.[0]?.map((cell, i) => <th scope="col" key={i} className="p-3 sm:p-4 text-white">{cell}</th>)}</tr></thead>
              <tbody>{block.rows?.slice(1).map((row, i) => <tr key={i} className="border-t border-border">{row.map((cell, j) => j === 0 ? <th scope="row" key={j} className="p-3 sm:p-4 font-medium text-[#212121]">{cell}</th> : <td key={j} className="p-3 sm:p-4 align-top text-[#212121]">{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>;
        case "cta":
          return <p key={index} className="text-lg text-foreground leading-relaxed">Пройдите <Link className="text-foreground underline underline-offset-4" to="/start/" onClick={() => trackCTAClick({ location: "blog_inline_start", buttonText: "бесплатная проверка бизнес-процесса" })}>бесплатную проверку бизнес-процесса</Link> или изучите <Link className="text-foreground underline underline-offset-4" to="/ai-agents/hermes/" onClick={() => trackCTAClick({ location: "blog_inline_hermes", buttonText: "варианты установки и внедрения Hermes" })}>варианты установки и внедрения Hermes</Link>.</p>;
        case "link":
          return <p key={index}><Link className="text-foreground underline underline-offset-4" to={block.href ?? "/start/"}>{block.text}</Link>.</p>;
        case "inlineLinks":
          return <p key={index} className="text-lg text-muted-foreground leading-relaxed">{block.text}{block.links?.map((link, i) => <span key={i}>{i > 0 ? (block.separator ?? ", ") : ""}{link.href.startsWith("/") ? <Link className="text-foreground underline underline-offset-4" to={link.href}>{link.label}</Link> : <a className="text-foreground underline underline-offset-4" href={link.href}>{link.label}</a>}</span>)}.</p>;
        case "messengerSources":
          return <p key={index} className="text-base text-muted-foreground">Источники: <a className="text-foreground underline underline-offset-4" href="https://core.telegram.org/bots/api">документация Telegram</a>, <a className="text-foreground underline underline-offset-4" href="https://dev.max.ru/docs-api/">документация MAX для бизнеса</a>, <a className="text-foreground underline underline-offset-4" href="https://dev.max.ru/docs/chatbots/bots-create/create">порядок создания и модерации ботов MAX</a>.</p>;
        case "comparisonSources":
          return <p key={index} className="text-base text-muted-foreground">Источники: <a className="text-foreground underline underline-offset-4" href="https://docs.openclaw.ai/">официальная документация OpenClaw</a> и <a className="text-foreground underline underline-offset-4" href="https://hermes-agent.nousresearch.com/docs/">официальная документация Hermes Agent</a>.</p>;
        case "source":
          return <p key={index} className="text-base text-muted-foreground">Источник: <a className="text-foreground underline underline-offset-4" href="https://hermes-agent.nousresearch.com/docs/">официальная документация Hermes Agent</a>.</p>;
      }
    })}
  </div>
);

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPostBySlug(slug) : undefined;
  const relatedPosts = slug ? getRelatedPosts(slug) : [];

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<BlogImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const openLightbox = (images: BlogImage[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  // Convert Russian date to ISO format
  const russianMonths: Record<string, string> = {
    'января': '01', 'февраля': '02', 'марта': '03', 'апреля': '04',
    'мая': '05', 'июня': '06', 'июля': '07', 'августа': '08',
    'сентября': '09', 'октября': '10', 'ноября': '11', 'декабря': '12'
  };

  const seoData = useMemo(() => {
    if (!post) return null;
    const canonicalUrl = `https://aleksamois.ru/materials/blog/${slug}/`;
    const dateMatch = post.date.match(/(\d+)\s+(\S+)\s+(\d{4})/);
    const isoDate = dateMatch
      ? `${dateMatch[3]}-${russianMonths[dateMatch[2]] || '01'}-${dateMatch[1].padStart(2, '0')}`
      : post.date;
    const wordCount = [post.content.intro, ...post.content.sections.flatMap(s => [s.content, ...(s.rich ?? []).flatMap(block => [block.text ?? '', ...(block.items ?? []), ...(block.rows ?? []).flat()])]), post.content.conclusion]
      .join(' ').split(/\s+/).length;
    const articleImage = post.content.introImage?.src
      ? (post.content.introImage.src.startsWith('http') ? post.content.introImage.src : `https://aleksamois.ru${post.content.introImage.src}`)
      : "https://aleksamois.ru/og-neuroresheniya-v1.png";

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.seo.metaDescription,
      "datePublished": isoDate,
      "dateModified": post.updatedAt ?? isoDate,
      "mainEntityOfPage": { "@type": "WebPage", "@id": canonicalUrl },
      "image": articleImage,
      "inLanguage": "ru",
      "wordCount": wordCount,
      "author": { "@id": "https://aleksamois.ru/#person" },
      "publisher": { "@id": "https://aleksamois.ru/#organization" },
      "keywords": post.seo.keywords.join(", ")
    };

    const faqStructuredData = post.content.faq && post.content.faq.length > 0 ? {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": post.content.faq.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": { "@type": "Answer", "text": item.answer }
      }))
    } : null;

    return { canonicalUrl, articleImage, structuredData, faqStructuredData };
  }, [post, slug]);

  if (!slug || !post) {
    return <Navigate to="/materials/blog" replace />;
  }

  // Collect all images for lightbox
  const allImages: BlogImage[] = [];
  if (post.content.introImage) allImages.push(post.content.introImage);
  post.content.sections.forEach(section => {
    if (section.image) allImages.push(section.image);
    if (section.images) allImages.push(...section.images);
  });

  // Check if a list looks like numbered items (starts with "1.", "2.", etc.)
  const isNumberedList = (list: string[]) => {
    return list.length > 0 && /^\d+\./.test(list[0]);
  };

  return (
    <PageTransition>
      {seoData && (
        <Helmet>
          <title>{post!.title} | Александра Моисеева</title>
          <meta name="description" content={post!.seo.metaDescription} />
          <meta name="keywords" content={post!.seo.keywords.join(", ")} />
          <link rel="canonical" href={seoData.canonicalUrl} />
          <meta property="og:title" content={post!.title} />
          <meta property="og:description" content={post!.seo.metaDescription} />
          <meta property="og:url" content={seoData.canonicalUrl} />
          <meta property="og:type" content="article" />
          <meta property="og:image" content={seoData.articleImage} />
          <meta property="og:image:type" content="image/png" />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:image" content={seoData.articleImage} />
          <script type="application/ld+json">
            {JSON.stringify(seoData.structuredData)}
          </script>
          {seoData.faqStructuredData && (
            <script type="application/ld+json">
              {JSON.stringify(seoData.faqStructuredData)}
            </script>
          )}
        </Helmet>
      )}
      <div className="min-h-screen bg-background">
        
      
      <PageBreadcrumbs currentPage={post.title} parentPages={[{label:"Материалы",href:"/materials"},{label:"Блог",href:"/materials/blog"}]} />
      <main>
      <article className="pt-8 md:pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <Link 
            to="/materials/blog" 
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Вернуться к блогу</span>
          </Link>

          <header className="mb-12">
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className="text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full">
                {post.category}
              </span>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {post.date}{post.updatedAt && <> · Обновлено <time dateTime={post.updatedAt}>{post.updatedAt.split("-").reverse().join(".")}</time></>}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {post.readTime}
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-foreground leading-tight mb-6">
              {post.title}
            </h1>

            <p className="text-xl text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          <div className="prose prose-lg max-w-none">
            {/* Intro with optional side image */}
            {post.content.introImage ? (
              <div className="flex flex-col md:flex-row gap-6 items-start mb-10">
                <div className="flex-1">
                  <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                    {post.content.intro}
                  </p>
                </div>
                <div className="w-full md:w-1/3 shrink-0">
                  <BlogPostImageCompact
                    image={post.content.introImage}
                    onClick={() => openLightbox(allImages, allImages.indexOf(post.content.introImage!))}
                  />
                </div>
              </div>
            ) : (
              <p className="text-lg text-muted-foreground leading-relaxed mb-10 whitespace-pre-line">
                {post.content.intro}
              </p>
            )}

            {post.content.sections.map((section, index) => {
              const isEven = index % 2 === 0;
              const hasImage = !!section.image;
              const hasImages = section.images && section.images.length > 0;

              // Determine if list should be styled as numbered cards
              const numberedCards = section.list && isNumberedList(section.list);

              return (
                <section
                  key={index}
                  className={`mb-10 pb-10 ${index < post.content.sections.length - 1 ? 'border-b border-border/50' : ''}`}
                >
                  {/* Section heading with accent bar */}
                  <h2 className="text-2xl text-foreground mb-4 border-l-4 border-primary pl-4">
                    <span className="font-semibold">{section.heading}</span>
                  </h2>

                  {["Из чего складывается стоимость голосового бота", "Из чего складывается бюджет поиска по документам", "Что включить в бюджет чат-бота", "OpenClaw, «Гермес» и индивидуальная разработка"].includes(section.heading) && (
                    <p className="mb-3"><Link className="text-primary-dark underline underline-offset-4" to="/pricing">Действующие цены и условия НейроРешений</Link></p>
                  )}

                  {/* Content + single image side by side */}
                  {hasImage ? (
                    <div className={`flex flex-col md:flex-row gap-6 items-start ${!isEven ? 'md:flex-row-reverse' : ''}`}>
                      <div className="flex-1">
                        <p className="text-lg text-muted-foreground leading-relaxed mb-4 whitespace-pre-line">
                          {section.content}
                        </p>
                        {section.list && !numberedCards && (
                          <ul className="space-y-3 mb-4">
                            {section.list.map((item, itemIndex) => (
                              <li key={itemIndex} className="flex gap-3">
                                <span className="text-primary mt-1.5">•</span>
                                <span className="text-base text-muted-foreground">{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="w-full md:w-1/3 shrink-0">
                        <BlogPostImageCompact
                          image={section.image!}
                          onClick={() => openLightbox(allImages, allImages.indexOf(section.image!))}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-lg text-muted-foreground leading-relaxed mb-4 whitespace-pre-line">
                        {section.content}
                      </p>
                      {section.list && !numberedCards && (
                        <ul className="space-y-3 mb-4">
                          {section.list.map((item, itemIndex) => (
                            <li key={itemIndex} className="flex gap-3">
                              <span className="text-primary mt-1.5">•</span>
                              <span className="text-base text-muted-foreground">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}

                  {/* Numbered list as mini-cards */}
                  {numberedCards && section.list && (
                    <div className="grid gap-3 sm:grid-cols-2 mt-4">
                      {section.list.map((item, itemIndex) => {
                        // Extract number prefix if exists
                        const match = item.match(/^(\d+)\.\s*(.*)/s);
                        const num = match ? match[1] : String(itemIndex + 1);
                        const text = match ? match[2] : item;

                        return (
                          <div
                            key={itemIndex}
                            className="flex gap-4 items-start p-4 rounded-xl bg-muted/60 border border-border/40"
                          >
                            <span className="shrink-0 w-8 h-8 rounded-lg bg-primary/15 text-primary font-semibold text-sm flex items-center justify-center">
                              {num}
                            </span>
                            <span className="text-base text-muted-foreground leading-relaxed">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {section.rich && <BlogRichContent blocks={section.rich} />}

                  {/* Multiple images in compact grid */}
                  {hasImages && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                      {section.images!.map((img, imgIndex) => (
                        <BlogPostImageCompact
                          key={imgIndex}
                          image={img}
                          onClick={() => openLightbox(allImages, allImages.indexOf(img))}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {/* Conclusion with quote styling */}
            {post.content.conclusion && <div className="bg-primary/10 rounded-2xl p-4 sm:p-6 md:p-8 my-12 relative overflow-hidden">
              <Quote className="absolute top-4 right-4 h-12 w-12 text-primary/15" />
              <p className="text-lg text-muted-foreground leading-relaxed font-medium whitespace-pre-line relative z-10">
                {post.content.conclusion.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
                  /^https?:\/\//.test(part) ? (
                    <a
                      key={i}
                      href={part}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-2 hover:text-primary/80 break-all"
                    >
                      {part}
                    </a>
                  ) : (
                    <span key={i}>{part}</span>
                  )
                )}
              </p>
            </div>}

            {/* Lead magnet banner for checklist article */}
            {['hermes-agent-dlya-biznesa', 'openclaw-ili-hermes-agent'].includes(post.slug) && (
              <p className="my-6"><a className="underline underline-offset-4" href="/materials/hermes-guide/">Как установить «Гермес» и проверить сводку по трём заказам</a></p>
            )}
            {post.slug === 'testirovanie-ii-assistenta-baza-znanii' && (
              <div className="my-12 bg-gradient-to-r from-primary/15 to-primary/5 border-l-4 border-primary rounded-xl p-5 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Чек-лист: 30 вопросов для проверки ИИ-ассистента
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Шаблон проверки корпоративного помощника содержит примеры вопросов, эталонные ответы и таблицу оценки.
                    </p>
                    <PillButton to="/materials/checklist-30" size="lg" variant="outline-dark">Открыть чек-лист</PillButton>
                  </div>
                </div>
              </div>
            )}

            {post.editorial && (
              <section className="mb-10">
                <h2 className="text-2xl font-semibold text-foreground mb-4 border-l-4 border-primary pl-4">{post.editorial.heading}</h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">{post.editorial.practice}</p>
                <ul className="space-y-2">
                  {post.editorial.links.map(link => <li key={link.href}><Link className="text-primary-dark underline underline-offset-4" to={link.href}>{link.label}</Link></li>)}
                </ul>
                {post.editorial.sources.length > 0 && (
                  <div className="mt-5">
                    <h3 className="font-semibold">Документация, проверено 29.11.2026</h3>
                    <ul className="mt-2 space-y-2">
                      {post.editorial.sources.map(link => <li key={link.href}><a className="text-primary-dark underline underline-offset-4" href={link.href}>{link.label}</a></li>)}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {post.content.faq && post.content.faq.length > 0 && (
              <FAQTeaser items={post.content.faq} title="Часто задаваемые вопросы" showAllLink={false} embedded />
            )}
          </div>

          {post.editorial && <div className="border-t border-border pt-12 mt-12">
            <div className="bg-muted rounded-2xl p-4 sm:p-6 md:p-8 text-center">
              <h3 className="text-2xl text-foreground mb-4">Следующий шаг</h3>
              <div>
                <PillButton size="lg" variant="dark" onClick={() => trackCTAClick({ location: 'blog_post', buttonText: post.editorial.cta.label })} to={post.editorial.cta.href}>{post.editorial.cta.label}</PillButton>
              </div>
            </div>
          </div>}
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="py-10 md:py-14 lg:py-16 bg-muted">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-xl sm:text-2xl md:text-3xl text-foreground mb-8 text-center">
              Читайте <span className="font-semibold">также</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedPosts.map((relatedPost) => (
                <Link 
                  key={relatedPost.slug} 
                  to={`/materials/blog/${relatedPost.slug}`}
                  className="bg-card rounded-2xl p-4 sm:p-6 shadow-soft hover:shadow-card transition-all duration-300 border border-border"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {relatedPost.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{relatedPost.readTime}</span>
                  </div>
                  
                  <h3 className="text-xl font-medium text-foreground mb-3 leading-tight">
                    {relatedPost.title}
                  </h3>
                  
                  <p className="text-base text-muted-foreground mb-4 leading-relaxed line-clamp-3">
                    {relatedPost.excerpt}
                  </p>
                  
                  <span className="text-primary hover:text-primary/80 font-medium text-sm flex items-center">
                    Читать <ArrowRight className="ml-1 h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
        <Partners />
      </main>

        <Footer />
        
      </div>

      <PhotoLightbox
        images={allImages}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />
    </PageTransition>
  );
};

export default BlogPost;
