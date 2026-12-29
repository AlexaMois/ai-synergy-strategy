import { hermesPrice, hermesPriceSummary, licenseBoundaries, licenseCadence, licenseException, operatingTerms } from "@/data/commercialTerms";
import { adaptation, audit, consultation, trainingFormats, trainingTitle } from "@/data/expertOffers";
import { useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";
import { ArrowRight, ArrowUpRight, Check, Database, FileSearch } from "lucide-react";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageBreadcrumbs from "@/components/PageBreadcrumbs";
import catalog from "@/data/commercialCatalog.json";
import { rubles, tenderTrial } from "@/data/tenderCommercial";
import BrandSketch, { type BrandSketchName } from "@/components/BrandSketch";
import portal from "@/assets/cases/aktrans/portal.webp";
import dashboard from "@/assets/cases/aktrans/dashboard.webp";
import jarvis from "@/assets/cases/aktrans/jarvis-menu.webp";
import { setContactIntent } from "@/lib/contactIntent";
import { requestDiagnosticAutostart } from "@/lib/diagnosticState";
import { commercialDirections, MiniCard, money } from "./CommercialCards";

const mini=catalog.mini;
const heroSketches: Record<string, BrandSketchName> = {
  "knowledge-book-key": "knowledgeBookKey",
  "ready-agents-multitool": "readyAgentsMultitool",
  product: "products",
  analytics: "audit",
  "agent-jack": "agentJack",
  agent: "routing",
  workflow: "automation",
  task: "task",
  messages: "routing",
  documents: "products",
};

function Action({id,title,format="connect",license,children}:{id:string;title:string;format?:string;license?:string;children:ReactNode}){
 const {pathname}=useLocation();
 return <Link className="nr-cta" to={"/start?offer="+encodeURIComponent(id)+"&format="+encodeURIComponent(format)+(license?"&license="+encodeURIComponent(license):"")+"#contact"} onClick={()=>setContactIntent({kind:id==="expert-onsite"?"onsite":"implementation",offerId:id,offerLabel:title,format,licensePlan:license,sourcePath:pathname,context:null,process:title})}>{children}<ArrowRight size={18} aria-hidden="true"/></Link>;
}
function Page({title,description,children,pageClass=""}:{title:string;description:string;children:ReactNode;pageClass?:string}){
 const {pathname}=useLocation();const url="https://aleksamois.ru"+pathname.replace(/\/$/,"")+"/";
 return <PageTransition><Helmet><title>{title} | НейроРешения</title><meta name="description" content={description}/><link rel="canonical" href={url}/><meta property="og:title" content={title+" | НейроРешения"}/><meta property="og:description" content={description}/><meta property="og:url" content={url}/><meta property="og:type" content="website"/><meta property="og:image" content="https://aleksamois.ru/og-neuroresheniya-v1.png"/></Helmet><div className="min-h-screen bg-background"><PageBreadcrumbs currentPage={title} parentPages={pathname.replace(/\/+$/, "").startsWith("/mini-agents/") ? [{label:"Продукты и автоматизация",href:"/services"},{label:"ИИ-агенты для бизнеса",href:"/ai-agents"},{label:"Готовые ИИ-агенты",href:"/mini-agents"}] : pathname.replace(/\/+$/, "").startsWith("/ai-agents/") || pathname.replace(/\/+$/, "") === "/mini-agents" ? [{label:"Продукты и автоматизация",href:"/services"},{label:"ИИ-агенты для бизнеса",href:"/ai-agents"}] : pathname.replace(/\/+$/, "").startsWith("/products/") ? [{label:"Продукты и автоматизация",href:"/services"},{label:"Программные продукты",href:"/products"}] : ["/products","/ai-agents"].includes(pathname.replace(/\/+$/, "")) ? [{label:"Продукты и автоматизация",href:"/services"}] : undefined}/><main className={["nr-commercial",pageClass].filter(Boolean).join(" ")}>{children}</main><Footer/></div></PageTransition>;
}
const approvedHeroAccents: Record<string, [string,string]> = {
  "ИИ-агенты для бизнеса": ["ИИ-агенты", "для бизнеса"],
  "Решения для рабочих задач вашего бизнеса": ["Решения для рабочих задач", "вашего бизнеса"],
  "Готовые решения для регулярной работы": ["Готовые решения для", "регулярной работы"],
  "Для одной задачи один ИИ-агент": ["Для одной задачи", "один ИИ-агент"],
  "Стоимость решений": ["Стоимость", "решений"]
};
function BrandHeroTitle({title}:{title:string}) { const parts=approvedHeroAccents[title]; return <>{parts ? <>{parts[0]}{" "}<em>{parts[1]}</em></> : title.replace(/\.$/,"")}</>; }
function Hero({eyebrow,title,description,subtitle,features,price,tone="mint",art="workflow",children}:{eyebrow:string;title:string;description:string;subtitle?:string;features?:string[];price?:string;tone?:string;art?:string;children?:ReactNode}){
 return <section className="nr-wrap nr-hero"><div className={"nr-hero-panel nr-"+tone}><div>{eyebrow.startsWith("ИИ-агент · ")&&<p className="nr-eyebrow">{eyebrow.slice("ИИ-агент · ".length)}</p>}<h1><BrandHeroTitle title={title}/></h1>{subtitle&&<h2 className="mt-4">{subtitle}</h2>}<p className="nr-lead">{description}</p>{features&&<ul className="nr-checklist mt-4">{features.map(feature=><li key={feature}><Check size={19} aria-hidden="true"/><span>{feature}</span></li>)}</ul>}{price&&<p className="nr-price">{price}</p>}{children&&<div className="nr-actions">{children}</div>}</div>{art==="audit-sketch"?<BrandSketch name="audit" className="nr-art bt-expert-sketch"/>:<BrandSketch name={heroSketches[art] ?? "automation"} className="nr-art bt-commercial-sketch" tone="graphite"/>}</div></section>;
}
function SolutionsArt({kind}:{kind:string}){
 const names: Record<string, BrandSketchName> = {hero:"automation", products:"products", ai:"routing", expert:"audit"};
 const sketch = names[kind] ?? "automation";
 return <BrandSketch name={sketch} className={kind === "hero" ? "bt-sol-hero-sketch" : "bt-sol-art"}/>;
}
export function SolutionsPage(){return <Page pageClass="nr-solutions bt-solutions" title="Продукты и решения для бизнеса" description="Продукты, ИИ-агенты для бизнеса, комплексная автоматизация и экспертная работа."><style>{`
.bt-solutions{--bt-cyan:#3ddce8;--bt-gloss:linear-gradient(154deg,#434343 0%,#292929 19%,#1d1d1d 39%,#151515 55%,#252525 56%,#191919 75%,#101010 100%);--bt-titan:linear-gradient(135deg,#505659,#34393b 44%,#272b2d);--bt-steel:repeating-linear-gradient(0deg,#ffffff12 0px,#ffffff12 1px,#00000005 1px,#00000005 2px),linear-gradient(110deg,#b4b4b4,#d9d9d9 18%,#f2f2f2 37%,#c2c2c2 57%,#e5e5e5 82%,#bcbcbc);--bt-shadow:0 12px 26px #21212117,0 3px 7px #21212109;background:white;color:#212121;font-family:Raleway,Arial,sans-serif}
.bt-solutions .bt-sol-wrap{width:min(1240px,calc(100% - 64px));margin-inline:auto}
.bt-solutions :is(h1,h2,h3){font-family:"Golos Text",Arial,sans-serif!important;font-weight:700!important;letter-spacing:-.035em;line-height:1.12!important;color:inherit!important;margin:0}
.bt-solutions.bt-solutions :is(h1,h2,h3) em,.bt-solutions .bt-sol-expert em{font-family:Georgia,"Times New Roman",serif!important;font-weight:400!important;font-style:italic;color:inherit!important;font-size:inherit}
.bt-solutions h1{font-size:clamp(30px,3.35vw,48px)!important;line-height:1.04!important}.bt-solutions h1 em{display:block}
.bt-solutions h2{font-size:clamp(27px,2.55vw,36px)!important}.bt-solutions h3{font-size:clamp(21px,1.85vw,26px)!important;margin-bottom:12px}
.bt-solutions .bt-sol-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:42px;align-items:center;padding:22px 0 32px}
.bt-solutions .bt-sol-line{display:block;width:60px;height:4px;background:var(--bt-cyan);margin-bottom:24px}.bt-solutions .bt-sol-eyebrow{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.17em;margin-bottom:17px}
.bt-solutions .bt-sol-lead{font-size:20px;color:#3d3d3d;line-height:1.5;margin:25px 0;max-width:620px}
.bt-solutions .bt-sol-hero-art{min-height:0;border-radius:32px;background:#212121 var(--bt-gloss);display:grid;place-items:center;box-shadow:0 15px 30px #00000027,inset 0 1px 2px #ffffff29;padding:26px;min-width:0}
.bt-solutions .bt-sol-hero-art img{width:100%;height:auto;max-height:240px;object-fit:contain}
.bt-solutions .bt-sol-cta{display:inline-flex;align-items:center;justify-content:space-between;gap:20px;border-radius:999px;padding:8px 8px 8px 22px;min-height:52px;background:#212121;color:white!important;font-weight:700;font-size:15px;text-decoration:none;max-width:100%}
.bt-solutions .bt-sol-cta>span:last-child{display:grid;place-items:center;flex:0 0 36px;width:36px;height:36px;border-radius:50%;background:var(--bt-cyan);color:#212121}
.bt-solutions .bt-sol-catalog{padding:25px 0 64px}.bt-solutions .bt-sol-catalog>h2{margin-bottom:22px}
.bt-solutions .bt-sol-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.bt-solutions .bt-sol-card{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 1fr;gap:20px;align-content:start;position:relative;border:1px solid #d9d9d9;border-radius:30px;padding:26px;min-width:0;min-height:0;background:white;color:#212121;text-decoration:none;box-shadow:var(--bt-shadow);transition:transform .18s,box-shadow .18s}
.bt-solutions .bt-sol-products{background-color:#c6e9ed;background-image:var(--bt-blue-titan)}
.bt-solutions .bt-sol-card:hover{transform:translateY(-3px);box-shadow:0 17px 36px #21212123}.bt-solutions a:focus-visible{outline:3px solid #212121;outline-offset:5px}
.bt-solutions .bt-sol-ai{background:#34393b var(--bt-titan);color:white;border-color:#34393b}
.bt-solutions .bt-sol-automation{background:#212121 var(--bt-gloss);color:white;border-color:#212121;grid-column:1/-1;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);grid-template-rows:auto auto;align-items:center;min-height:0;gap:24px;padding:26px}
.bt-solutions .bt-sol-expert{background-color:#d9d9d9;background-image:var(--bt-steel);grid-column:1/-1;grid-template-columns:minmax(0,1fr) minmax(0,.78fr);grid-template-rows:auto auto;align-items:center;min-height:0;gap:16px 24px;padding:26px}
.bt-solutions .bt-sol-top{display:flex;align-items:center;justify-content:space-between;gap:15px;grid-column:1/-1}
.bt-solutions .bt-sol-index{font-size:13px;font-weight:600;letter-spacing:.12em;color:#3d3d3d}.bt-solutions :is(.bt-sol-ai,.bt-sol-automation) .bt-sol-index{color:#f2f2f2}
.bt-solutions .bt-sol-arrow{width:46px;height:46px;flex:none;border-radius:50%;background:#212121;color:white;display:grid;place-items:center}
.bt-solutions :is(.bt-sol-ai,.bt-sol-automation) .bt-sol-arrow{background:var(--bt-cyan);color:#212121}
.bt-solutions .bt-sol-card p{font-size:16px;line-height:1.5;max-width:480px;color:inherit!important}
.bt-solutions .bt-sol-card .bt-sol-meta{margin-top:21px;font:600 17px/1.4 "Golos Text",Arial,sans-serif;color:inherit!important}
.bt-solutions .bt-sol-art{height:90px;width:min(100%,260px);justify-self:end;align-self:end}
.bt-solutions .bt-sol-automation .bt-sol-art{height:105px;width:100%;max-width:430px;align-self:center}
.bt-solutions .bt-sol-expert .bt-sol-meta{font-size:clamp(24px,3vw,40px);line-height:1.15;margin:0;border-left:1px solid #21212144;padding-left:32px}
.bt-solutions .bt-sol-method{padding:12px 0 64px}.bt-solutions .bt-sol-method-inner{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;gap:55px;border-top:1px solid #d9d9d9;padding-top:45px}
.bt-solutions .bt-sol-method p{font-size:19px;color:#3d3d3d;line-height:1.5;max-width:560px;margin-bottom:22px}
div:has(>main.bt-solutions) #contact{background:white;padding:12px 0 60px}
div:has(>main.bt-solutions) #contact>.container>div{max-width:1240px!important;background:#212121 linear-gradient(154deg,#434343,#292929 19%,#1d1d1d 39%,#151515 55%,#252525 56%,#101010);border-radius:32px;padding:42px}
div:has(>main.bt-solutions) #contact .grid.lg\\:grid-cols-\\[40\\%_60\\%\\]{grid-template-columns:minmax(0,.83fr) minmax(0,1.17fr);gap:50px}
div:has(>main.bt-solutions) #contact .section-title{color:#fff!important}div:has(>main.bt-solutions) #contact .section-title .font-semibold{font-family:Georgia,"Times New Roman",serif!important;color:#fff!important;font-weight:400!important;font-style:italic}
div:has(>main.bt-solutions) #contact .section-title+p{color:#fff!important}div:has(>main.bt-solutions) #contact form{background:#fff;color:#212121;min-width:0}
div:has(>main.bt-solutions) #contact .grid:has(>form)>div:first-child,div:has(>main.bt-solutions) #contact .grid:has(>form)>form{opacity:1!important;transform:none!important;animation:none!important}
@media(max-width:800px){.bt-solutions .bt-sol-wrap{width:calc(100% - 36px)}.bt-solutions .bt-sol-hero,.bt-solutions .bt-sol-grid,.bt-solutions .bt-sol-method-inner{grid-template-columns:minmax(0,1fr);gap:22px}.bt-solutions .bt-sol-hero{padding:14px 0 36px}.bt-solutions .bt-sol-lead{font-size:17px;margin:18px 0}.bt-solutions .bt-sol-hero-art{min-height:0;padding:20px;border-radius:24px}.bt-solutions .bt-sol-hero-art img{max-height:225px}.bt-solutions .bt-sol-card{min-height:0;padding:24px;gap:16px;border-radius:24px;grid-template-columns:minmax(0,1fr);grid-template-rows:auto}.bt-solutions .bt-sol-art,.bt-solutions .bt-sol-automation .bt-sol-art{height:105px;max-width:260px}.bt-solutions .bt-sol-expert .bt-sol-meta{border-left:0;border-top:1px solid #21212144;padding:15px 0 0}.bt-solutions .bt-sol-catalog{padding:12px 0 44px}.bt-solutions .bt-sol-method{padding-bottom:40px}.bt-solutions .bt-sol-method-inner{padding-top:30px}.bt-solutions .bt-sol-method p{font-size:17px}div:has(>main.bt-solutions) #contact>.container>div{padding:23px;border-radius:24px}div:has(>main.bt-solutions) #contact .grid.lg\\:grid-cols-\\[40\\%_60\\%\\]{grid-template-columns:minmax(0,1fr);gap:22px}}
@media(max-width:359px){.bt-solutions .bt-sol-wrap{width:calc(100% - 28px)}.bt-solutions .bt-sol-card{padding:20px}.bt-solutions h1{font-size:30px!important}.bt-solutions h3{font-size:25px!important}}
@media(prefers-reduced-motion:reduce){.bt-solutions .bt-sol-card{transition:none}.bt-solutions .bt-sol-card:hover{transform:none}}
`}</style><div className="bt-sol-wrap"><section className="bt-sol-hero"><div><span className="bt-sol-line"/><h1>Решения для рабочих задач <em>вашего бизнеса</em></h1><p className="bt-sol-lead">От одной повторяющейся операции до корпоративной цифровой системы. Выберите решение по рабочей задаче, масштабу и ожидаемому результату</p><Link className="bt-sol-cta" to="/start"><span>С чего начать</span><span><ArrowRight size={18}/></span></Link></div><div className="bt-sol-hero-art"><SolutionsArt kind="hero"/></div></section><section className="bt-sol-catalog" aria-label="Направления"><h2>Выберите <em>решение</em></h2><div className="bt-sol-grid">{commercialDirections.map((item,i)=><Link key={item.id} to={item.href} className={"bt-sol-card bt-sol-"+item.id}><div className="bt-sol-top"><span className="bt-sol-index">{String(i+1).padStart(2,"0")} / {["ПРОДУКТЫ","ИИ-АГЕНТЫ","АВТОМАТИЗАЦИЯ","ЭКСПЕРТНАЯ РАБОТА"][i]}</span><span className="bt-sol-arrow"><ArrowUpRight size={24} aria-hidden="true"/></span></div><div><h3>{item.title}</h3><p>{item.body}</p>{item.id!=="expert"&&<p className="bt-sol-meta">{item.meta}</p>}</div>{item.id==="expert"?<p className="bt-sol-meta">Бесплатная проверка<br/><em>Выезд 8 000 ₽</em></p>:<SolutionsArt kind={item.id}/>}</Link>)}</div></section><section className="bt-sol-method"><div className="bt-sol-method-inner"><div><span className="bt-sol-line"/><h2>От процессов <em>к технологии</em></h2></div><div><p>Изучаем работу, определяем потери, проектируем решение и подтверждаем результат на согласованных данных.</p>
<nav aria-label="Услуги для бизнеса" className="flex flex-col items-start gap-3 my-5">
  <Link to="/services/avtomatizaciya-biznes-processov/" className="font-semibold underline underline-offset-4">Автоматизация бизнеса в Красноярске</Link>
  <Link to="/services/cifrovizaciya-biznesa/" className="font-semibold underline underline-offset-4">С чего начать цифровизацию бизнеса</Link>
  <Link to="/services/vnedrenie-ii-v-biznes/" className="font-semibold underline underline-offset-4">Внедрение ИИ в бизнес</Link>
</nav><Link className="bt-sol-cta" to="/cases"><span>Результаты клиентов</span><span><ArrowRight size={18}/></span></Link></div></div></section></div></Page>}
export function ProductsPage(){return <Page title="Программные продукты" description="НейроТендеролог и система управления корпоративными знаниями." pageClass="bt-products-cards"><Hero eyebrow="Программные продукты" title="Готовые решения для регулярной работы" description="НейроТендеролог ищет и анализирует закупки для предпринимателей и тендерных команд. Корпоративный портал знаний открывает сотрудникам поиск по рабочим документам с учётом прав доступа. Выберите продукт по задаче и обсудите подключение." art="product"/><section className="nr-wrap nr-section nr-two"><Link className="nr-flat nr-mint" to="/services/neurotenderolog"><FileSearch size={40}/><h2>НейроТендеролог</h2><p>Ищет закупки по 400+ площадкам и присылает подходящие в MAX или Telegram. Документы доступны по ссылке на Яндекс.Диск, подробный разбор запускается кнопкой «Подходит».</p><BrandSketch name="products" className="nr-art" tone="graphite"/><span className="nr-text-link">Посмотреть продукт <ArrowRight size={18}/></span></Link><Link className="nr-flat nr-lavender" to="/products/knowledge-management"><Database size={40}/><h2>Корпоративный портал знаний</h2><p>Документы, инструкции и регламенты в единой системе.</p><img src={portal} alt="Портал знаний из проекта АкТрансСервис"/><span className="nr-text-link">Посмотреть продукт <ArrowRight size={18}/></span></Link></section></Page>}
function Licenses({value,onChange}:{value?:string;onChange?:(x:string)=>void}){
 return <div className="nr-license-grid">{catalog.licenses.map(t=><div key={t.id} data-license={t.id} className={"nr-license "+(value===t.id?"nr-selected":"")}>{onChange?<label><input type="radio" name="license" value={t.id} checked={value===t.id} onChange={()=>onChange(t.id)}/><strong>{t.name}</strong></label>:<strong>{t.name}</strong>}<p className="nr-price">{money(t.price)} <small>/ мес.</small></p><p>{t.includes}</p><p>За 12 месяцев {money(t.price * 12)}</p></div>)}</div>;
}
export function MiniAgentsPage(){const [filter,setFilter]=useState("Все");const groups=["Все",...new Set(mini.map(m=>m.group))];return <Page title="Готовые ИИ-агенты" description="15 прикладных ИИ-агентов: отдельная цена внедрения и ежемесячная лицензия."><Hero eyebrow="ИИ-агенты" title="Готовые ИИ-агенты для бизнеса: цены и внедрение" subtitle="Одна задача, один ИИ-агент" description="Сравните 15 готовых ИИ-агентов для работы с заявками, документами и отчётами. В карточке каждого агента указаны результат, цена внедрения и условия лицензии." price="Внедрение от 25 000 ₽" tone="lavender" art="ready-agents-multitool"><a className="nr-cta" href="#catalog">Выбрать решение <ArrowRight size={18}/></a></Hero><section className="nr-wrap nr-section"><h2>Как купить</h2><ol className="list-decimal pl-5"><li>Выберите агента в каталоге.</li><li>Оставьте заявку из его карточки.</li><li>Согласуем рабочую задачу, данные, необходимые интеграции и критерии результата.</li><li>Стоимость внедрения и лицензирования определяется условиями выбранного агента.</li></ol></section><section id="catalog" className="nr-wrap nr-section"><div className="nr-section-head"><h2>Каталог решений</h2><span>{mini.filter(x=>filter==="Все"||x.group===filter).length} из 15</span></div><div className="nr-filters" aria-label="Группа задач">{groups.map(g=><button type="button" key={g} aria-pressed={g===filter} onClick={()=>setFilter(g)}>{g}</button>)}</div><div className="nr-mini-grid">{mini.filter(x=>filter==="Все"||x.group===filter).map(x=><MiniCard key={x.id} item={x} inCatalog/>)}</div></section><section className="nr-wrap nr-section"><h2>Ежемесячное использование</h2><p className="nr-lead">Внедрение оплачивается разово. {licenseCadence}</p><Licenses/><p className="nr-note">Исключительные права на собственный код сохраняются за НейроРешениями. Индивидуальная поддержка согласуется отдельно. {licenseException}</p><p className="nr-note">{licenseBoundaries}</p></section></Page>}
function TextParagraphs({text}:{text:string}){return <>{text.split("\n\n").map((p,i)=><p key={i}>{p}</p>)}</>}
function Demo({slug}:{slug:string}){
 const demos:Record<string,{title:string;columns:string[];rows:string[][]}>={
 "excel-deadlines":{title:"Контроль сроков",columns:["Документ","Дата","Действие"],rows:[["Поверка оборудования","04.12.2026","Напомнить ответственному"],["Удостоверение","12.12.2026","Запланировать продление"],["Договор","20.12.2026","Проверить условия"]]},
 "chat-tasks":{title:"Журнал поручений",columns:["Поручение","Ответственный","Статус"],rows:[["Проверить документы","Специалист","В работе"],["Согласовать график","Руководитель","К уточнению"],["Подготовить отчёт","Менеджер","Срок согласован"]]},
 "bank-cashflow":{title:"Ежедневная сводка ДДС",columns:["Статья","Сумма","Статус"],rows:[["Поступления","125 000 ₽","Учтено"],["Оплата поставщикам","42 000 ₽","Учтено"],["Переводы между счетами","30 000 ₽","Отдельный учёт"],["Спорный платёж","8 000 ₽","На уточнение"]]},
 "management-dashboards":{title:"Показатели отдела",columns:["Показатель","План","Факт"],rows:[["Заявки","100","94"],["Обработано","90","87"],["Требуют уточнения","5","7"]]}};
 const d=demos[slug];if(!d)return null;
 return <section className="nr-demo"><p className="nr-eyebrow">Иллюстративный пример · демонстрационные данные</p><h3>{d.title}</h3><table><thead><tr>{d.columns.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{d.rows.map((r,i)=><tr key={i}>{r.map((x,k)=><td key={k}>{x}</td>)}</tr>)}</tbody></table></section>
}
const miniEditorial: Record<string,{h1:string;description:string;intro:string;heading:string;example:string;q:string;a:string;url:string;label:string;related?:{to:string;label:string}}> = {
  "max-files": {
    "h1": "Выгрузка файлов из MAX в сетевые папки",
    "description": "Забираем согласованные Excel, PDF и другие файлы из рабочего чата MAX и раскладываем по сетевым папкам. Внедрение от 35 000 ₽.",
    "intro": "Когда отчёты приходят в чат, ответственный скачивает их по одному и ищет папку для каждого подразделения. Агент отбирает документы по согласованным правилам и сохраняет исходники в нужных папках.",
    "heading": "Как файлы из чата попадают в папку",
    "example": "Excel-отчёт в рабочем чате MAX → агент проверяет имя и дату, выбирает папку по правилу → ответственный получает файл в сетевой папке и уведомление.",
    "q": "Какие чаты и форматы входят во внедрение?",
    "a": "Один рабочий чат, согласованные форматы файлов и одна структура сетевых папок. Дополнительные чаты и маршруты оцениваются отдельно.",
    "url": "/mini-agents/max-accounting-reconciliation",
    "label": "Сверка сведений из MAX с учётом"
  },
  "max-accounting-reconciliation": {
    "h1": "Автоматическая сверка данных из MAX с учётной системой",
    "description": "Сопоставляем сообщения из MAX с согласованной выгрузкой учётной системы. Ответственный получает список расхождений. Внедрение от 50 000 ₽.",
    "intro": "Сотрудник сверяет записи из чата с выгрузкой вручную. При разном порядке строк легко пропустить изменение статуса. Агент сравнивает записи по согласованным полям, сотрудник проверяет расхождения.",
    "heading": "По каким полям сверяются записи",
    "example": "Сообщение механика и Excel-выгрузка 1С → агент сопоставляет номер автомобиля, дату и статус → ответственный получает список строк с расхождениями.",
    "q": "Можно ли подключить ещё один источник или PDF?",
    "a": "Внедрение охватывает один чат и одну согласованную выгрузку. Дополнительные источники и извлечение данных из PDF оцениваются отдельно.",
    "url": "/mini-agents/max-files",
    "label": "Сбор файлов из MAX",
    related: { to: "/services/avtomatizaciya-biznes-processov#data-reconciliation", label: "Как сверять данные из нескольких источников" }
  },
  "excel-deadlines": {
    "h1": "Контроль сроков и напоминания из Excel",
    "description": "Агент ежедневно проверяет контрольные даты в Excel и напоминает ответственным о поверках, продлении документов и договорах. Внедрение от 25 000 ₽.",
    "intro": "Ответственный открывает таблицу и вручную ищет ближайшие даты. Агент ежедневно проверяет один согласованный реестр, предупреждает о приближении срока и выделяет просроченные записи.",
    "heading": "Как контрольная дата превращается в напоминание",
    "example": "Строка Excel с документом, датой и ответственным → агент сравнивает дату с настроенным порогом → сотрудник получает напоминание о предстоящем действии.",
    "q": "Подойдёт ли существующая таблица?",
    "a": "Да, если согласованы расположение файла, поля контрольных дат и ответственные. Дополнительные реестры оцениваются отдельно.",
    "url": "/mini-agents/employee-permits",
    "label": "Контроль допусков по реестру сотрудников"
  },
  "employee-permits": {
    "h1": "Контроль сроков допусков сотрудников из Excel",
    "description": "Проверяем обязательные поля и сроки удостоверений, пропусков и допусков. Ответственный получает список на продление. Внедрение от 45 000 ₽.",
    "intro": "Ответственный сверяет обязательные документы по каждому сотруднику. Агент проверяет заполнение согласованных полей и сроки действия, чтобы подготовить список на проверку и продление.",
    "heading": "Что видно в реестре допусков",
    "example": "Строка Excel с сотрудником, видом допуска и датой действия → агент ищет пропуск или приближение срока → ответственный получает перечень записей, требующих внимания.",
    "q": "Можно ли вести разные сроки по видам документов?",
    "a": "Да. Правила контроля задаются для согласованных видов документов в одном реестре. Сложные условия и кадровые интеграции рассчитываются отдельно.",
    "url": "/mini-agents/excel-deadlines",
    "label": "Напоминания по любым контрольным датам"
  },
  "fleet-docs-maintenance": {
    "h1": "Контроль ТО автопарка и документов транспорта",
    "description": "Следим за ТО по времени или пробегу, сроками документов, картами тахографов и поверками. Внедрение от 40 000 ₽.",
    "intro": "Механик ведёт даты обслуживания, документы и пробег в реестре. Агент проверяет сроки по каждому автомобилю и формирует список мероприятий для ответственного.",
    "heading": "Как из реестра получается план действий",
    "example": "Карточка транспорта с датой действия документа и данными пробега → агент применяет правила обслуживания → ответственный получает список машин и предстоящих действий.",
    "q": "Входит ли прямое подключение к 1С или телематике?",
    "a": "Стандартный запуск использует один реестр, например Excel или подготовленную выгрузку из 1С. Прямые интеграции рассчитываются отдельно.",
    "url": "/mini-agents/employee-permits",
    "label": "Контроль документов водителей"
  },
  "plaud-meetings": {
    "h1": "Автоматизация совещаний: протоколы и поручения из PLAUD",
    "description": "Готовим протокол по корпоративному шаблону из материалов PLAUD. Выделяем решения, сроки и поручения. Внедрение от 65 000 ₽.",
    "intro": "После встречи сотрудник вручную перечитывает расшифровку и собирает решения. Агент использует подготовленные PLAUD материалы, оформляет протокол и объединяет итоги нескольких встреч.",
    "heading": "Как запись превращается в протокол",
    "example": "Материалы записанной в PLAUD планёрки → агент выделяет решения, поручения и явно названные сроки → руководитель получает протокол по шаблону.",
    "q": "Что входит в запуск и как оплачивается PLAUD?",
    "a": "В запуск входят работа с PLAUD, один шаблон и сводки. Устройство и подписка оплачиваются отдельно. Создание задач в системе учёта клиентов рассчитывается отдельно.",
    "url": "/materials/plaud-guide",
    "label": "Инструкция по записи и расшифровке PLAUD"
  },
  "field-trip-reports": {
    "h1": "Автоматизация отчётов о выездах с телефона",
    "description": "Сотрудник отправляет голос, текст и фото в мессенджере. Агент формирует Excel-отчёт со ссылками на Яндекс Диск. Внедрение от 65 000 ₽.",
    "intro": "После выезда сотрудник собирает текст и фотографии, руководитель сводит разрозненные отчёты. Агент переносит сведения из сообщений в согласованный шаблон и добавляет ссылки на фотографии.",
    "heading": "Как голос и фото попадают в отчёт",
    "example": "Голосовое сообщение о работах и фото с выезда → агент выделяет результаты и сохраняет фотографии → руководитель получает строку Excel со ссылками.",
    "q": "Где хранятся данные и фотографии?",
    "a": "Данные сохраняются в Excel, фотографии на Яндекс Диске. Базовый запуск охватывает один мессенджер и один шаблон.",
    "url": "/cases/business-travel",
    "label": "Смежный кейс автоматизации командировок"
  },
  "chat-tasks": {
    "h1": "Задачи из рабочих чатов и переписки",
    "description": "Агент собирает поручения из переписки в журнал, выделяет указанных ответственных и сроки. Внедрение от 75 000 ₽.",
    "intro": "Поручения смешиваются с обсуждениями. Агент выделяет договорённости из переписки и отмечает записи, где сотруднику предстоит уточнить срок или ответственного.",
    "heading": "Как поручение попадает в журнал",
    "example": "Сообщение «Анна, проверь договор до пятницы» → агент выделяет действие, ответственного и указанный срок → поручение появляется в журнале для проверки.",
    "q": "Что происходит с поручением без срока?",
    "a": "Агент отмечает отсутствие срока. Ответственный уточняет его по рабочему процессу компании.",
    "url": "/mini-agents/plaud-meetings",
    "label": "Поручения и протоколы из материалов встреч"
  },
  "employee-messages": {
    "h1": "Адресная рассылка уведомлений сотрудникам",
    "description": "Выбирайте адресатов, проверяйте текст и подтверждайте отправку через согласованный канал. Внедрение от 45 000 ₽.",
    "intro": "Перед рассылкой ответственный собирает адресатов и сверяет список вручную. Агент готовит сообщение для выбранных сотрудников или группы, а сотрудник проверяет список и подтверждает отправку.",
    "heading": "Как проходит адресная отправка",
    "example": "Список сотрудников и сообщение → ответственный выбирает группу и подтверждает текст и адресатов → агент отправляет сообщения и фиксирует результаты отправки.",
    "q": "Кто подтверждает отправку?",
    "a": "Ответственный сотрудник проверяет текст и список получателей перед отправкой. Отчёт отражает результаты отправки.",
    "url": "/mini-agents/chat-tasks",
    "label": "Сбор поручений из рабочей переписки"
  },
  "website-crm-leads": {
    "h1": "Интеграция формы сайта с системой учёта клиентов",
    "description": "Переносим поля заявки в систему учёта клиентов и отправляем ответственному ссылку на карточку через выбранный канал. Внедрение от 40 000 ₽.",
    "intro": "Менеджер может поздно заметить обращение из формы. Решение создаёт карточку из согласованных полей заявки и уведомляет ответственного со ссылкой на неё.",
    "heading": "Как обращение попадает в систему учёта клиентов",
    "example": "Имя, телефон и текст в форме сайта → агент переносит поля и создаёт карточку в системе учёта клиентов → менеджер получает уведомление со ссылкой.",
    "q": "Какие формы и каналы входят в запуск?",
    "a": "Одна форма, согласованная система учёта клиентов и один канал: MAX, Telegram или электронная почта. Дополнительные формы и маршруты оцениваются отдельно.",
    "url": "/mini-agents/customer-voice-requests",
    "label": "Обработка заявок из голосовых сообщений",
    related: { to: "/services/automation#order-exchange", label: "Как проверить обмен заказами сайта с 1С" }
  },
  "customer-voice-requests": {
    "h1": "Заявки из голосовых сообщений в Excel или Google Таблице",
    "description": "Преобразуем голосовые сообщения в структурированные заявки. Менеджер уточняет поля и подтверждает запись. Внедрение от 60 000 ₽.",
    "intro": "Менеджер прослушивает аудио и переносит детали запроса вручную. Агент выделяет сведения, проверяет обязательные поля и показывает заявку менеджеру перед сохранением.",
    "heading": "Как аудио превращается в строку заявки",
    "example": "Голосовое сообщение о перевозке → агент расшифровывает запрос и заполняет согласованные поля → менеджер уточняет недостающие данные и подтверждает запись в таблицу.",
    "q": "Когда заявка сохраняется в таблицу?",
    "a": "После проверки и подтверждения менеджером. Агент показывает обязательные поля, требующие уточнения.",
    "url": "/cases/cargo-express",
    "label": "Кейс обработки заявок в транспортной компании"
  },
  "bank-cashflow": {
    "h1": "Автоматизация ДДС по операциям из банков",
    "description": "Объединяем операции Т-Банка и Точки, распределяем по статьям ДДС и формируем Excel-отчёт. Внедрение от 95 000 ₽.",
    "intro": "Сотрудник собирает операции из разных банков и сводит их вручную. Агент объединяет движения денег, применяет согласованные правила и отдельно показывает платежи на уточнение.",
    "heading": "Как банковские операции попадают в ДДС",
    "example": "Операции из Т-Банка и Точки → агент распределяет их по статьям, отдельно учитывает переводы между своими счетами → руководитель получает сводку Excel.",
    "q": "Кто загружает подготовленные данные в 1С?",
    "a": "Файл обмена готовит агент. Загрузку в конкретную конфигурацию выполняет специалист клиента. Базовый объём до 1 000 операций в месяц.",
    "url": "/mini-agents/management-dashboards",
    "label": "Показатели компании на панели управленческих показателей"
  },
  "construction-purchase-calculator": {
    "h1": "Калькулятор закупки строительных материалов из Excel",
    "description": "Калькулятор рассчитывает объём закупки по Excel-спецификации, единицам и кратности упаковок. Внедрение от 145 000 ₽.",
    "intro": "Снабженец пересчитывает спецификацию в закупочные единицы и сверяет с перечнем цен. Калькулятор применяет согласованные правила по нормам, упаковкам и комплектующим и готовит закупочную ведомость.",
    "heading": "Как спецификация превращается в закупочную ведомость",
    "example": "Excel-спецификация и справочники → калькулятор пересчитывает потребность в закупочные единицы и упаковки → снабженец получает ведомость с количеством и стоимостью.",
    "q": "Подходит ли новая спецификация другого формата?",
    "a": "Базовое внедрение охватывает один согласованный формат Excel. Новые форматы, группы материалов и правила оцениваются отдельно.",
    "url": "/mini-agents/market-price-analyst",
    "label": "Сравнение цен поставщиков",
    related: { to: "/services/avtomatizaciya-biznes-processov#data-reconciliation", label: "Как проверить расчёты и расхождения в Excel" }
  },
  "management-dashboards": {
    "h1": "Управленческая панель на данных компании",
    "description": "Ключевые показатели бизнеса на одном экране. Объединяем до двух источников данных, визуализируем план и факт, добавляем ИИ-анализ. Внедрение от 45 000 ₽",
    "intro": "Руководитель сопоставляет план и факт в нескольких таблицах. Панель объединяет согласованные показатели и показывает отклонения и пробелы в данных.",
    "heading": "Как источники превращаются в показатели",
    "example": "Таблицы с планом и фактом → агент обновляет показатели по расписанию, показывает пропуски и поясняет основные отклонения → руководитель видит сводку на одном экране.",
    "q": "Какой объём входит в одну панель показателей?",
    "a": "До двух подготовленных источников, восьми показателей и пяти визуализаций. Расходы на ИИ-модель оплачиваются отдельно.",
    "url": "/mini-agents/bank-cashflow",
    "label": "Отчёт о движении денег из банков"
  },
  "market-price-analyst": {
    "h1": "Нейроаналитик рыночных цен",
    "description": "Сопоставляем до 50 позиций по одному типу источников и готовим еженедельную сводку цен со ссылками. Внедрение от 95 000 ₽.",
    "intro": "Снабженец сверяет артикулы и характеристики в перечнях цен и на сайтах. Агент сопоставляет позиции из списка и готовит сравнительный отчёт с ценами и источниками.",
    "heading": "Как номенклатура превращается в сводку цен",
    "example": "Список артикулов в Excel → агент сверяет наименования и характеристики в согласованном источнике → снабженец получает сводку предложений со ссылками.",
    "q": "Можно ли одновременно использовать сайты и перечни цен?",
    "a": "В базовый объём входит один тип источников на выбор. Сочетание источников и расчёт доставки оцениваются отдельно; ежемесячные условия согласуются по задаче.",
    "url": "/mini-agents/construction-purchase-calculator",
    "label": "Расчёт закупочного количества по спецификации"
  }
};

const industryLinks: Record<string, { to: string; label: string }> = {
  "construction-purchase-calculator": { to: "/services/avtomatizaciya-stroitelstva/", label: "Автоматизация строительства" },
  "market-price-analyst": { to: "/services/avtomatizaciya-snabzheniya/", label: "Автоматизация снабжения" },
  "website-crm-leads": { to: "/services/avtomatizaciya-otdela-prodazh/", label: "Автоматизация отдела продаж" },
};

export function MiniAgentDetailPage(){const {slug}=useParams();const item=mini.find(x=>x.slug===slug);const [plan,setPlan]=useState("license");if(!item)return <Navigate to="/mini-agents" replace/>;const editorial=miniEditorial[item.slug];const chosen=catalog.licenses.find(t=>t.id===plan)??catalog.licenses[0];return <Page title={item.name} description={editorial.description}><Hero eyebrow={"ИИ-агент · "+item.group} title={editorial.h1} subtitle={item.slug==="market-price-analyst"?"Автоматический мониторинг цен поставщиков":undefined} description={item.headline} price={"Внедрение от "+money(item.price)} tone="mint" art={item.group==="Финансы и аналитика"?"analytics":item.group==="Заявки"?"messages":item.group==="Документы и контроль"?"documents":"task"}><Action id={item.id} title={item.name} format="connect" license={item.license==="standard"?plan:undefined}>{item.cta}</Action></Hero><section className="nr-wrap nr-section nr-result-grid bt-agent-result"><div><h2>Какую задачу решает</h2><p className="nr-lead">{editorial.intro}</p></div><div className="nr-flat nr-lavender"><h2>Результат для компании</h2><p>{item.result}</p></div></section><section className="nr-wrap nr-section"><h2>{editorial.heading}</h2><div className="nr-prose"><p><strong>Как работает решение</strong><br/><span>Иллюстративный сценарий.</span> {editorial.example}</p><h3>{item.exampleTitle}</h3><TextParagraphs text={item.example}/><h3>{editorial.q}</h3><p>{editorial.a}</p><p><Link className="nr-text-link" to={editorial.url}>{editorial.label}</Link></p>{editorial.related && <p><Link className="nr-text-link" to={editorial.related.to}>{editorial.related.label}</Link></p>}{industryLinks[item.slug] && (
  <p><Link className="nr-text-link" to={industryLinks[item.slug].to}>{industryLinks[item.slug].label}</Link></p>
)}</div><Demo slug={item.slug}/></section><section className="nr-wrap nr-section nr-result-grid"><div><h2>Что делает ИИ-агент</h2><ul className="nr-checklist">{item.features.map(x=><li key={x}><Check size={19}/><span>{x}</span></li>)}</ul></div><div className="nr-flat nr-mint"><h2>Стоимость внедрения</h2><p className="nr-price">от {money(item.price)}</p><h3>В стандартное внедрение входит</h3><p>{item.included}</p><h3>Дополнительные условия</h3><p>{item.extra}</p></div></section><section className="nr-wrap nr-section"><h2>Стоимость использования</h2>{item.license==="standard"?<><Licenses value={plan} onChange={setPlan}/><div className="nr-total"><div><span>Разовое внедрение</span><strong>от {money(item.price)}</strong></div><div><span>Лицензия за 12 месяцев</span><strong>{money(chosen.price*12)}</strong></div><div><span>Базовая стоимость первого года</span><strong data-year-total={item.price+chosen.price*12}>от {money(item.price+chosen.price*12)}</strong></div></div><p className="nr-note">{licenseCadence} {licenseBoundaries} Внешние расходы учитываются отдельно. Выбранная лицензия: {chosen.name}.</p></>:<p className="nr-lead">Ежемесячная стоимость и бюджет первого года рассчитываются индивидуально по способу мониторинга, используемым сервисам и объёму данных.</p>}<Action id={item.id} title={item.name} format="connect" license={item.license==="standard"?plan:undefined}>{item.cta}</Action></section></Page>}
export function KnowledgePage(){return <Page title="Корпоративный портал знаний" description="Документы, инструкции и регламенты в единой интеллектуальной системе. Ролевой доступ, поиск, контроль состояния базы."><Hero eyebrow="Программный продукт" title="Корпоративный портал знаний с ИИ" subtitle="Поиск по инструкциям и регламентам компании" description="Сотрудник задаёт рабочий вопрос и находит подходящий документ среди материалов, доступных по его роли. Руководитель управляет доступом и видит, какие документы пора пересмотреть." features={["Единое пространство документов","Интеллектуальный поиск","Управление правами доступа","Контроль состояния базы"]} tone="lavender" art="knowledge-book-key"><Action id="product-knowledge-management" title="Корпоративный портал знаний" format="demo">Запросить демонстрацию</Action></Hero><section className="nr-wrap nr-section nr-result-grid"><div><h2>Знания доступны в рабочем процессе</h2><p className="nr-lead">Сотрудник находит нужный документ по названию, содержанию или смыслу запроса. Права учитываются до поиска. Руководитель видит состояние корпоративной базы, сроки, статусы и сведения, требующие внимания.</p><p>В проекте «АкТрансСервис» реализованы портал документов с ролевым и проектным доступом, полнотекстовый поиск, поиск по базе знаний и рабочий интерфейс Джарвис в MAX.</p></div><figure className="nr-figure"><img src={portal} alt="Реальный экран корпоративного портала АкТрансСервис"/><figcaption>Реальный экран из опубликованного кейса АкТрансСервис.</figcaption></figure></section><section className="nr-wrap nr-section nr-result-grid"><figure className="nr-figure"><img src={dashboard} alt="Панель управленческих показателей корпоративного портала"/><figcaption>Реальный пример контроля состояния базы.</figcaption></figure><div><h2>Контроль знаний и документов</h2><ul className="nr-checklist">{["Структура документов, проектов, ролей и источников.","Доступ по роли и проекту.","Поиск по карточкам, содержимому и смыслу.","Контроль сроков, статусов и полноты базы.","Корпоративные сценарии через согласованные интерфейсы.","Сохранение корпоративного опыта.","Снижение зависимости от отдельных специалистов."].map(x=><li key={x}><Check size={19}/><span>{x}</span></li>)}</ul><Link className="nr-text-link" to="/cases/aktransservice/#aktrans-access">Как устроены поиск и доступ в АкТрансСервисе <ArrowRight size={18}/></Link></div></section><section className="nr-wrap nr-section nr-result-grid"><div className="nr-flat nr-mint"><h2>Стоимость и подключение</h2><p>Согласуем состав, источники документов, доступы, инфраструктуру, условия подключения и стоимость по задаче компании.</p><Action id="product-knowledge-management" title="Корпоративный портал знаний" format="connect">Обсудить подключение</Action></div><figure className="nr-figure"><img src={jarvis} alt="Рабочий интерфейс Джарвис из кейса"/><figcaption>Интерфейс Джарвис в реализованном проекте.</figcaption></figure><div className="nr-prose"><h3>Что проверить на демонстрации портала?</h3><p>Подготовьте типовые вопросы сотрудников и перечень документов, в которых лежат ответы. Проверьте, что поиск выдаёт подходящий материал, а доступ соответствует роли.</p></div><p><Link className="nr-text-link" to="/materials/blog/testirovanie-ii-assistenta-baza-znanii">Как проверить ответы на материале компании</Link></p><p><Link className="nr-text-link" to="/materials/blog/rag-dlya-biznesa/">Поиск по документам для бизнеса: как ИИ находит ответы</Link></p></section></Page>}
export function AgentsPage(){return <Page title="ИИ-агенты для бизнеса" description="Поручите ИИ-агентам повторяющиеся рабочие задачи. Выберите готового агента, персонального помощника или индивидуальную разработку под процессы вашей компании."><Hero eyebrow="ИИ-агенты" title="ИИ-агенты для бизнеса" description="Для одной повторяющейся операции выберите готового агента. Для поручений через мессенджер рассмотрите «Гермес». Для своих правил, систем и полномочий обсудите индивидуальную разработку." tone="turquoise" art="agent-jack"><a href="#formats" className="nr-cta">Выбрать ИИ-агента <ArrowRight size={18} aria-hidden="true"/></a></Hero><section id="formats" className="nr-wrap nr-section nr-two nr-agent-formats bt-card-grid scroll-mt-24"><Link className="nr-flat nr-mint" to="/mini-agents"><BrandSketch name="agentStamp" className="bt-card-sketch"/><h2>Готовые ИИ-агенты</h2><p>Автоматизируйте конкретную рабочую задачу: обработку документов, контроль сроков, сбор заявок, подготовку отчётов.</p><strong className="nr-price">от 25 000 ₽</strong><span className="nr-text-link">Выбрать ИИ-агента <ArrowRight size={18}/></span></Link><Link className="nr-flat nr-lavender" to="/ai-agents/hermes"><BrandSketch name="hermesPlanner" className="bt-card-sketch"/><h2>«Гермес»</h2><p>Три формата для повседневных поручений, работы руководителя и сценариев компании.</p><strong className="nr-price">от 36 000 ₽</strong><span className="nr-text-link">Познакомиться с «Гермес» <ArrowRight size={18}/></span></Link><Link className="nr-flat nr-white" to="/ai-agents/custom"><BrandSketch name="agentKey" className="bt-card-sketch"/><h2>Индивидуальные ИИ-агенты</h2><p>Разрабатываем специализированных ИИ-агентов, которые выполняют задачи вашего предприятия по установленным правилам, работают с корпоративными данными и подключёнными системами.</p><strong>Стоимость по объёму проекта</strong><span className="nr-text-link">Обсудить разработку <ArrowRight size={18}/></span></Link></section><section className="nr-wrap nr-section bt-scale"><h2>Выберите <em>подходящий масштаб</em></h2><div className="bt-card-grid bt-scale-grid">{[["Готовые ИИ-агенты","Одна повторяющаяся задача","/mini-agents"],["«Гермес»","Персональный ИИ-агент с рабочими инструментами","/ai-agents/hermes"],["Индивидуальный агент","Специализированный исполнитель задач","/ai-agents/custom"],["Комплексная автоматизация","Связанная система процессов, людей и программ","/services/automation"]].map(([a,b,c])=><Link key={a} to={c}><strong>{a}</strong><span>{b}</span><ArrowRight size={18}/></Link>)}</div><div className="nr-prose"><h3>Как выбрать между готовым агентом и разработкой?</h3><p>Если типовой сценарий совпадает с Вашей задачей, откройте карточку агента. Если процесс требует собственных правил, полномочий и интеграций, начните с обсуждения проекта.</p><p><Link className="nr-text-link" to="/services/vnedrenie-ii-v-biznes/">Как проверить ИИ на пилоте</Link></p></div></section></Page>}
export function HermesPage() {
  return <Page title="«Гермес»" description={hermesPriceSummary + "."}>
    <Hero eyebrow="ИИ-агенты · Hermes" title="ИИ-агент «Гермес»" description="Поручайте «Гермес» поиск информации, работу с файлами и подготовку материалов через привычный мессенджер. Выберите формат под повседневные задачи руководителя или рабочие сценарии компании." tone="turquoise" art="agent-jack">
      <a href="#hermes-formats" className="nr-cta">Сравнить форматы <ArrowRight size={18} aria-hidden="true"/></a>
    </Hero>
    <section id="hermes-formats" className="nr-wrap nr-section scroll-mt-28">
      <h2>Три формата «Гермес»</h2>
      <div className="nr-offer-grid">
        {catalog.hermes.map((offer, index) => <article key={offer.id} id={offer.id} className={"nr-flat nr-offer-card scroll-mt-28 " + ["nr-mint", "nr-lavender", "nr-white"][index]}>
          <h3>{offer.name}</h3>
          <p className="nr-price">{hermesPrice(offer)}</p>
          <dl className="space-y-3">
            <div><dt className="font-semibold">Когда подходит</dt><dd>{offer.situation}</dd></div>
            <div><dt className="font-semibold">Что входит</dt><dd>{offer.included}
              {offer.id === "hermes-advanced" && <ul className="nr-checklist mt-2">{offer.features?.map(feature => <li key={feature}><Check size={18} aria-hidden="true"/><span>{feature}</span></li>)}</ul>}
              {offer.modules && <ul className="mt-2 space-y-2">{offer.modules.map(([name, description]) => <li key={name}><strong>{name}.</strong> {description}</li>)}</ul>}
            </dd></div>
            <div><dt className="font-semibold">Что получите</dt><dd>{offer.result}</dd></div>
            <div><dt className="font-semibold">Дополнительные расходы</dt><dd>{offer.extra}</dd></div>
          </dl>
          <h4>Примеры задач</h4>
          <ul className="nr-checklist">{offer.scenarios.map(scenario => <li key={scenario}><Check size={18} aria-hidden="true"/><span>{scenario}</span></li>)}</ul>
          <Action id={offer.id} title={offer.name} format={offer.fixed ? "setup" : offer.price === null ? "project" : "adaptation"}>{offer.cta}</Action>
        </article>)}
      </div>
      <p className="nr-note">Для персональной установки проверяем три согласованные задачи. Для остальных форматов сценарии, полномочия и приёмку фиксируем в техническом задании.</p>
    </section>
    <section className="nr-wrap nr-section nr-result-grid">
      <div>
        <h2>Как из переписки получается список поручений</h2>
        <p>Пример сценария «Гермес» для руководителя. Вы передаёте переписку, к которой разрешён доступ.</p>
        <div className="nr-compare">
          <div><strong>Сообщение</strong><span>«Ольга, собери остатки по складу к четвергу. Иван, сверить позиции с заказом».</span></div>
          <div><strong>Черновик «Гермес»</strong><span>Ольга: собрать остатки к четвергу. Иван: сверить позиции с заказом. Срок для Ивана требуется уточнить.</span></div>
          <div><strong>Ваше решение</strong><span>Проверяете поручения, уточняете срок и выбираете, что передать команде.</span></div>
        </div>
      </div>
      <article className="nr-flat nr-white"><h3>{catalog.hermes[0].exampleTitle}</h3><p>{catalog.hermes[0].example}</p></article>
    </section>
    <section className="nr-wrap nr-section">
      <h2>Стоимость запуска и эксплуатации</h2>
      <p>«Гермес» распространяется по лицензии MIT. Разовый платёж покрывает развёртывание и настройку. Регулярные расходы зависят от выбранной модели и объёма обращений к ней, размещения и платных подключений. До запуска согласуем доступы, настройки и условия использования.</p>
      <a className="nr-text-link" href="/materials/hermes-guide/">Проверить «Гермес» на трёх учебных заказах</a>
      <a className="nr-text-link" href="https://github.com/NousResearch/hermes-agent/blob/main/LICENSE" target="_blank" rel="noreferrer">Лицензия базовой технологии <ArrowUpRight size={18}/></a>
    </section>
  </Page>;
}

export function CustomAgentsPage(){return <Page title="Индивидуальная разработка ИИ-агентов" description="Специализированные ИИ-агенты и мультиагентные системы с корпоративными знаниями, инструментами, интеграциями и полномочиями."><Hero eyebrow="Индивидуальная разработка" title="Разработка ИИ-агентов под процессы компании" description="Проектируем специализированных исполнителей с корпоративными знаниями, рабочими инструментами и согласованными полномочиями." price="Стоимость по объёму проекта" tone="turquoise" art="agent"><Action id="custom-agent" title="Индивидуальная разработка ИИ-агентов" format="project">Обсудить проект</Action></Hero><section className="nr-wrap nr-section nr-result-grid"><div><h2>Что получает предприятие</h2><p className="nr-lead">Рабочий сценарий с определёнными входными данными, действиями, результатом и ответственным за проверку. Агент использует согласованные инструменты, корпоративные знания и интеграции.</p></div><div className="nr-flat nr-mint"><h3>Границы полномочий</h3><p>Определяем доступы, правила действий, подтверждение значимых операций, обработку исключений и критерии приёмки. Стоимость зависит от числа сценариев, интеграций и инфраструктуры.</p></div></section><section className="nr-wrap nr-section"><h2>От процессов к технологии</h2><div className="nr-compare">{[["01","Изучаем процесс и измеряем исходные показатели."],["02","Определяем данные, инструменты и полномочия."],["03","Проектируем и тестируем сценарии."],["04","Проверяем результат и передаём инструкции."]].map(([a,b])=><div key={a}><strong>{a}</strong><span>{b}</span></div>)}</div><Link className="nr-text-link" to="/cases/aktransservice">Кейс решения аналогичной задачи <ArrowRight size={18}/></Link><div className="nr-prose"><h3>Как ограничить действия агента в рабочей системе?</h3><p>Перед разработкой согласуем, к каким данным агент получит доступ, какие действия сможет выполнять и в каких случаях потребуется подтверждение сотрудника.</p></div></section></Page>}
export function ExpertPage(){return <Page title="Экспертная работа" description="Бесплатная проверка бизнес-процесса, экспертная консультация, комплексный аудит, корпоративное обучение и ДПО."><Hero eyebrow="Экспертная работа" title="Экспертная работа: консультации по внедрению ИИ" subtitle="Определим, какой результат нужен вашему бизнесу" description="Разбираем рабочую задачу и выбираем следующий шаг: проверка процесса, экспертная консультация, аудит, корпоративное обучение или ДПО." tone="mint" art="audit-sketch"/><section className="nr-wrap nr-section nr-two nr-expert-grid bt-expert-rhythm"><div className="nr-flat nr-mint"><h2>Бесплатная проверка бизнес-процесса</h2><p>Проверьте один рабочий процесс, получите предварительные выводы и PDF.</p><strong className="nr-price">Бесплатно</strong><Link to="/start" className="nr-cta">Проверить процесс <ArrowRight size={18}/></Link></div><div id="onsite" className="nr-flat nr-white scroll-mt-28"><h2>{consultation.title}</h2><p>{consultation.summary} {consultation.result}</p><strong className="nr-price">8 000 ₽</strong><p className="nr-expert-credit">Стоимость полностью засчитывается в оплату последующего проекта автоматизации.</p><Action id="expert-onsite" title={consultation.title} format="consultation">Записаться на консультацию</Action></div><Link className="nr-flat nr-lavender" to="/services/digital-audit"><h2>Комплексный аудит бизнес-процессов</h2><p>{audit.result}</p><strong className="nr-price">от 116 000 ₽</strong><span className="nr-text-link">Подробнее <ArrowRight size={18}/></span></Link><article className="nr-flat nr-white"><h2>Корпоративное обучение</h2><p>{trainingTitle}</p><ul>{trainingFormats.map(item => <li key={item.id}><Link className="nr-text-link" to={"/services/digital-tools-program#" + item.id}>{item.title}: {item.hours} ч, {item.price}</Link></li>)}</ul><Link className="nr-text-link" to="/services/digital-tools-program#training-formats">Сравнить форматы <ArrowRight size={18}/></Link><div id="dpo" className="nr-prose scroll-mt-28"><h3>Дополнительное профессиональное образование</h3><p>Программы, документы и условия уточняются отдельно.</p><Action id="expert-dpo" title="Дополнительное профессиональное образование" format="training">Уточнить условия ДПО</Action></div></article><div className="nr-prose"><h3>Какой формат выбрать перед внедрением ИИ?</h3><p>Для одной операции начните с бесплатной проверки или экспертной консультации. Если затронуты несколько процессов и отделов, рассмотрите комплексный аудит. Для практики команды выберите обучение.</p></div><p><Link className="nr-text-link" to="/services/vnedrenie-ii-v-biznes/">Как проходит внедрение ИИ</Link></p></section></Page>}
export function CommercialPricingPage(){return <Page title="Цены и условия подключения" description="Стоимость ИИ-агентов, лицензий, «Гермеса», индивидуальных проектов и экспертных услуг." pageClass="bt-pricing-cards"><Hero eyebrow="Цены" title="Стоимость решений" description="Сначала сравните разовую стоимость запуска и ежемесячную плату. Затем проверьте расходы на инфраструктуру, внешние сервисы и дополнительные подключения. Стоимость индивидуального проекта зависит от согласованного объёма." tone="mint" art="analytics"/><section className="nr-wrap nr-section"><h2>Продукты</h2><div className="nr-compare"><Link to="/services/neurotenderolog"><strong>НейроТендеролог</strong><span>Настройка профиля и тест на {tenderTrial.days} дней · {rubles(tenderTrial.price)}</span><ArrowRight size={18}/></Link><Link to="/products/knowledge-management"><strong>Корпоративный портал знаний</strong><span>Условия и стоимость по запросу</span><ArrowRight size={18}/></Link></div></section><section className="nr-wrap nr-section"><h2>Готовые ИИ-агенты · разовое внедрение</h2><div className="nr-compare">{mini.map(m=><Link key={m.id} to={"/mini-agents/"+m.slug}><strong>{m.name}</strong><span>от {money(m.price)}</span><ArrowRight size={18}/></Link>)}</div><h2>Лицензии ИИ-агентов</h2><Licenses/><p className="nr-note">{licenseCadence} {licenseException}</p></section><section className="nr-wrap nr-section"><h2>ИИ-агенты и автоматизация</h2><div className="nr-compare">{[...catalog.hermes.map(offer=>[offer.name,hermesPrice(offer),"/ai-agents/hermes#"+offer.id]),["Индивидуальные ИИ-агенты","По объёму работ","/ai-agents/custom"],["Комплексная автоматизация бизнеса","от 260 000 ₽","/services/automation"],[adaptation.title,"По объёму работ","/services/automation#adaptation"]].map(([n,p,h])=><Link key={n} to={h}><strong>{n}</strong><span>{p}</span><ArrowRight size={18}/></Link>)}</div></section><section id="cost-factors" className="nr-wrap nr-section" aria-labelledby="cost-factors-heading">
  <h2 id="cost-factors-heading">Что влияет на стоимость цифровизации</h2>
  <div className="nr-prose">
    <ul className="nr-checklist">
      <li><Check size={19} aria-hidden="true"/><span><strong>Объём работ.</strong> Сколько операций, подразделений и исключений входит в первый этап.</span></li>
      <li><Check size={19} aria-hidden="true"/><span><strong>Источники и качество данных.</strong> Какие системы и таблицы нужно связать, где требуется подготовка данных.</span></li>
      <li><Check size={19} aria-hidden="true"/><span><strong>Интеграции и приёмка.</strong> Как передаются данные, кто проверяет результат и на каких примерах. Доработка конфигурации 1С оценивается отдельно.</span></li>
      <li><Check size={19} aria-hidden="true"/><span><strong>Эксплуатация.</strong> Какие лицензии, инфраструктура и внешние сервисы потребуются после запуска.</span></li>
    </ul>
    <p>Начните с одного процесса. Бесплатная проверка покажет, где сотрудники тратят время и какой первый шаг стоит рассмотреть.</p>
    <Link className="nr-cta" to="/start" onClick={requestDiagnosticAutostart}>Пройти бесплатную проверку бизнес-процесса <ArrowRight size={18} aria-hidden="true"/></Link>
  </div>
</section>
<section className="nr-wrap nr-section"><h2>Экспертная работа</h2><div className="nr-compare">{[["Бесплатная проверка бизнес-процесса","Бесплатно","/start"],[consultation.title,consultation.price,"/start?offer=expert-onsite&format=consultation#contact"],[audit.title,audit.price,"/services/digital-audit"],...trainingFormats.map(item=>["Корпоративная программа · "+item.title.toLowerCase(),item.price,"/services/digital-tools-program#"+item.id]),["ДПО","Действующие условия","/expert#dpo"]].map(([n,p,h])=><Link key={n} to={h}><strong>{n}</strong><span>{p}</span><ArrowRight size={18}/></Link>)}</div><p className="nr-note">{consultation.summary} {consultation.credit}</p></section><section className="nr-wrap nr-section"><h2>Условия эксплуатации</h2><p>Расходы на инфраструктуру и сторонние сервисы зависят от выбранного предложения. Сервер НейроРешений входит в тариф «Под управлением». Для «Гермес» расходы на модели, инфраструктуру и внешние сервисы оплачиваются отдельно. {operatingTerms} {licenseBoundaries}</p><Link className="nr-text-link" to="/legal/terms">Договор-оферта <ArrowRight size={18}/></Link></section></Page>}
