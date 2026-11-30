import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import ProcessFlowDiagram from "@/components/ProcessFlowDiagram";
import { tenderCaseFlowStart, tenderFlowOutcomes, tenderWeekBranches } from "@/data/tenderFlow";
import BrandSketch from "@/components/BrandSketch";
import PillButton from "@/components/PillButton";
import {
  tenderCaseCount, tenderCaseCounts, tenderCaseEvidence, tenderCaseExamples, tenderCaseOpportunityValue,
  tenderCasePercent, tenderCasePeriod, tenderCasePrice, tenderCaseProfiles, tenderCaseStatuses,
  tenderCaseTitle, tenderEvidenceUrl, tenderExclusionExamples, tenderInterfaceEvidence, tenderProductPath,
} from "@/data/tenderCase";
import { rubles, tenderDuration, tenderPending, tenderReviewMinutes, tenderTrial, tenderWorkflow } from "@/data/tenderCommercial";
import "./neuro-tenderolog-case.css";

const screenshots = [...tenderInterfaceEvidence, ...tenderCaseEvidence] as const;
type Screenshot = (typeof screenshots)[number];

const evidenceGroups = [
  { title: "Работа в мессенджере", images: screenshots.slice(0, 4) },
  { title: "Еженедельная отчётность", images: screenshots.slice(4, 6) },
  { title: "Контроль решений ИИ", images: screenshots.slice(6) },
];

const NeuroTenderologContent = () => {
  const [activeScreenshot, setActiveScreenshot] = useState<Screenshot | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openScreenshot = (image: Screenshot) => {
    setZoomed(false);
    setActiveScreenshot(image);
  };

  const closeScreenshot = () => {
    setZoomed(false);
    setActiveScreenshot(null);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeScreenshot && !dialog.open) dialog.showModal();
    if (!activeScreenshot && dialog.open) dialog.close();
  }, [activeScreenshot]);

  useEffect(() => {
    if (!activeScreenshot) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = original; };
  }, [activeScreenshot]);

  const { checked, excluded, selected, pending } = tenderCaseCounts;

  return (
    <>
      <main className="ntc-page">
        <section className="ntc-wrap ntc-hero" aria-labelledby="ntc-title">
          <div className="ntc-hero-layout">
            <div>
              <p className="ntc-kicker">Кейс НейроТендеролога</p>
              <h1 id="ntc-title">{tenderCaseTitle}</h1>
              <p className="ntc-lead">Результаты работы НейроТендеролога по двум направлениям: ИИ-консалтинг и ИИ-разработка. Данные рабочего реестра за {tenderCasePeriod}.</p>
            </div>
            <BrandSketch name="tenderSieve" className="ntc-hero-art" />
          </div>
          <dl className="ntc-headline-metrics">
            <div><dt>Закупок проверено по реестру</dt><dd>{tenderCaseCount(checked)}</dd></div>
            <div><dt>Вне заданных критериев</dt><dd>{tenderCasePercent(excluded)}</dd></div>
            <div><dt>Подходящих закупок</dt><dd>{selected}</dd></div>
            <div><dt>Закупок на рассмотрении</dt><dd>{pending}</dd></div>
          </dl>
        </section>

        <section className="ntc-wrap ntc-section ntc-task" aria-labelledby="ntc-task">
          <h2 id="ntc-task">Что нужно было изменить</h2>
          <div>
            <p>Команда «НейроРешений» искала закупки для собственного бизнеса по двум профилям. Нужно было находить закупки по ИИ-консалтингу и ИИ-разработке среди предложений с похожими формулировками. Такой поиск может вести сам предприниматель или тендерная команда.</p>
            <p>Цель автоматизации состояла в том, чтобы сократить ручной просмотр, выделять перспективные предложения и сохранить возможность проверить причину каждого решения.</p>
          </div>
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="ntc-flow">
          <h2 id="ntc-flow">Как устроен отбор закупок</h2>
          <ProcessFlowDiagram label="Как отобрали 350 закупок по двум направлениям" stages={tenderCaseFlowStart}
            branches={tenderWeekBranches} outcomes={tenderFlowOutcomes} />
          <div className="ntc-responsibilities">
            <div><h3>НейроТендеролог</h3><p>Собирает закупки, сопоставляет их с профилем, фиксирует статус и причину отбора или отсева.</p></div>
            <div><h3>Предприниматель или специалист</h3><p>Открывает доступные документы на Яндекс.Диске, запрашивает разбор кнопкой «Подходит», сверяет требования с оригиналом и принимает решение об участии.</p></div>
          </div>
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="ntc-results">
          <h2 id="ntc-results">Результаты за {tenderCasePeriod}</h2>
          <div className="ntc-charts">
            <figure className="ntc-chart ntc-status-chart">
              <figcaption><h3>Результат проверки {checked} закупок</h3></figcaption>
              <div className="ntc-stack" aria-hidden="true">
                {tenderCaseStatuses.map(item => (
                  <span key={item.tone} className={"ntc-bar-" + item.tone} style={{ flexGrow: item.value }} />
                ))}
              </div>
              <dl className="ntc-chart-legend">
                {tenderCaseStatuses.map(item => (
                  <div key={item.tone}>
                    <dt><span aria-hidden="true" className={"ntc-bar-" + item.tone} />{item.name}</dt>
                    <dd>{item.value} <span>{tenderCasePercent(item.value)}</span></dd>
                  </div>
                ))}
              </dl>
            </figure>
            <figure className="ntc-chart ntc-profile-chart">
              <figcaption><h3>Итоги по направлениям</h3></figcaption>
              <dl>
                {tenderCaseProfiles.map(profile => (
                  <div key={profile.title}>
                    <dt>{profile.title}</dt>
                    <dd>
                      <div className="ntc-volume" aria-hidden="true"><span style={{ width: `${profile.checked / checked * 100}%` }} /></div>
                      <span>{profile.checked} проверено · {profile.selected} отобрано</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </figure>
          </div>
          <p className="ntc-results-note">341 закупка вышла за рамки поиска по ИИ-консалтингу и ИИ-разработке. Например, «цифровая турбина» относится к медицинскому оборудованию. Конкретная причина по каждой позиции указана в Excel-реестре.</p>
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="ntc-examples">
          <h2 id="ntc-examples">Какие закупки обнаружила система</h2>
          <table className="ntc-examples">
            <thead><tr><th scope="col">Предмет закупки</th><th scope="col">Заявленная стоимость</th></tr></thead>
            <tbody>
              {tenderCaseExamples.map(example => (
                <tr key={example.subject}>
                  <th scope="row">{example.subject}</th>
                  <td>{example.kopecks === null ? "Цена отсутствует в источнике" : tenderCasePrice(example.kopecks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="ntc-opportunity">
            <strong>{tenderCasePrice(tenderCaseOpportunityValue)}</strong>
            <p>Объём обнаруженных коммерческих возможностей по четырём закупкам с указанной ценой. Выручку и выигранные контракты учитывают отдельно по подтверждённым результатам участия.</p>
          </div>
          <div className="ntc-followup">
            <h3>Почему система исключила закупки</h3>
            <dl className="ntc-status-details">
              {tenderExclusionExamples.map(([subject, reason]) => <div key={subject}><dt>{subject}</dt><dd>{reason}</dd></div>)}
            </dl>
            <h3>Что произошло со спорными предложениями</h3>
            <p>{tenderPending}</p>
          </div>
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="tender-evidence">
          <h2 id="tender-evidence">Что видит специалист</h2>
          <p className="ntc-intro">Октябрьские скриншоты показывают интерфейс продукта. Реконструкции и фрагменты реестра подписаны отдельно. Нажмите на изображение, чтобы рассмотреть детали.</p>
          {evidenceGroups.map(group => (
            <div className="ntc-evidence-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="ntc-evidence">
                {group.images.map(image => (
                  <article className="ntc-evidence-row" key={image.file}>
                    <div>
                      <p className="ntc-kicker">{image.kind}</p>
                      <h4>{image.title}</h4>
                      <p>{image.detail}</p>
                    </div>
                    <figure>
                      <button type="button" onClick={() => openScreenshot(image)} aria-label={"Увеличить изображение: " + image.title}>
                        <img src={tenderEvidenceUrl(image.file)} width={image.width} height={image.height} alt={image.title} decoding="async" />
                        <span className="ntc-zoom-icon" aria-hidden="true"><ZoomIn size={20} /></span>
                      </button>
                      <figcaption>
                        <a href={tenderEvidenceUrl(image.file)} target="_blank" rel="noopener noreferrer">Открыть файл в полном размере</a>
                      </figcaption>
                    </figure>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="ntc-efficiency">
          <h2 id="ntc-efficiency">Сколько времени может высвободиться</h2>
          <p className="ntc-intro">Расчёт по {excluded} исключённой закупке для двух профилей за {tenderCasePeriod}. Для оценки фактического финансового эффекта нужны замеры времени работы.</p>
          <dl className="ntc-calculation">
            {[3, 5].map(minutes => (
              <div key={minutes}>
                <dt>При {minutes} минутах на первичный просмотр</dt>
                <dd data-case-result={minutes}>{tenderDuration(tenderReviewMinutes(excluded, minutes))}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ntc-wrap ntc-section ntc-day" aria-labelledby="ntc-day">
          <h2 id="ntc-day">От карточки до решения об участии</h2>
          <div>
            <ol>{tenderWorkflow.map(([title, detail]) => <li key={title}><strong>{title}.</strong> {detail}</li>)}</ol>
            <p>Каждую пятницу получатели в MAX могут проверить результаты отбора и причины исключения по Excel-реестру.</p>
          </div>
        </section>

        <section className="ntc-wrap ntc-section" aria-labelledby="ntc-try">
          <div className="ntc-cta">
            <h2 id="ntc-try">Проверьте НейроТендеролога на закупках вашей компании</h2>
            <p>Индивидуальная настройка одного профиля и семь дней работы сервиса за {rubles(tenderTrial.price)}.</p>
            <div>
              <PillButton to={tenderProductPath + "#contact"}>Попробовать за {rubles(tenderTrial.price)}</PillButton>
              <Link to={tenderProductPath} className="bt-cta-text">Подробнее о продукте и <span className="ntc-cta-link-end">тарифах <ArrowRight size={17} aria-hidden="true" /></span></Link>
            </div>
          </div>
        </section>
      </main>
      <dialog
        ref={dialogRef}
        aria-label={activeScreenshot?.title ?? "Просмотр изображения"}
        onClose={closeScreenshot}
        onClick={(event) => { if (event.target === event.currentTarget) closeScreenshot(); }}
        className="bt-global-ui bt-tender-viewer fixed inset-0 m-auto w-[calc(100vw-24px)] max-w-[1050px] max-h-[calc(100dvh-24px)] overflow-hidden rounded-[24px] border border-white/15 bg-[#15191d] p-0 text-white shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-sm md:rounded-[30px]"
      >
        {activeScreenshot && (
          <div className="flex max-h-[88dvh] min-h-0 flex-col md:h-[min(88dvh,900px)]">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 px-4 py-3 sm:px-6">
              <p className="min-w-0 text-base font-semibold leading-snug text-white sm:text-lg">{activeScreenshot.title}</p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed(value => !value)}
                  aria-label={zoomed ? "Уменьшить изображение" : "Увеличить изображение в два раза"}
                  title={zoomed ? "Уменьшить" : "Увеличить"}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={closeScreenshot}
                  aria-label="Закрыть просмотр"
                  title="Закрыть"
                  autoFocus
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-foreground hover:bg-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-6">
              <div className={zoomed ? "flex min-h-full min-w-max items-start justify-start" : "flex min-h-0 items-center justify-center md:min-h-full"}>
                <img
                  src={tenderEvidenceUrl(activeScreenshot.file)}
                  width={activeScreenshot.width}
                  height={activeScreenshot.height}
                  alt={activeScreenshot.title}
                  className={zoomed ? "h-auto max-w-none rounded-xl" : "h-auto max-h-[calc(88dvh-125px)] w-auto max-w-full rounded-xl object-contain"}
                  style={zoomed ? { width: activeScreenshot.width * 2 } : undefined}
                />
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
};

export default NeuroTenderologContent;
