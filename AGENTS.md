# Project rules

- The industry chat block ("Узнаёте свой бизнес?") keeps its outer size across question-text changes: its window height is pinned per industry in `src/components/home/IndustryQuestions.tsx` (`chatMinH`) and the messages distribute the leftover space (`justify-between`). When the block's content, font size or padding changes, re-check that each tab's rendered block height still matches the value it had before, and update the pinned heights only together with that check.
- Dark plates that host artwork whose own background is pure black use the semantic `ink` token (`bg-ink`) instead of `dark-bg`, and the artwork spans the plate edge to edge — this keeps the artwork and the plate seamless instead of showing a rectangular seam.
- Footer owns the company-logo marquee after Contact on inner pages; Partners suppresses legacy page-level placements there while preserving the homepage placement, so one shared logo list cannot render duplicate rows.
- Process assessment is calculated locally in a pure module; only explicit Contact submission sends its summary through the existing short-lead handler, preventing automatic CRM records and duplicate form flows.
- Contact service intent is session-scoped on /start; case context is derived from the current published case route and appended to the existing mapped task field, avoiding stale cross-page context and invented CRM option IDs.
- Case catalog cards and problem filters use one typed public/draft data source with evidence descriptions; only published cases populate filters to prevent empty or unapproved categories.
- Universal case detail heroes read confirmed metrics from the catalog source while their editorial task/actions/results remain unchanged; this prevents separate display figures from drifting. Real tender screenshots stay in sequential text/media rows with original-file links for readable evidence on desktop and mobile.
- Assessment PDFs embed the existing local Cyrillic font and paginate text so exports work offline after the font loads without sending answers to another service.
- Process time is parsed and validated by the pure assessment module; unknown values remain nonnumeric so the UI and PDF never invent workload estimates.
- Process recommendations use conservative local work-type rules over the described current process, not storage or category precedence; ambiguous descriptions request clarification, and each recognized type supplies a measurable experiment without claiming an established cause.

- Technical SEO: route metadata, canonicals, sitemap and legacy targets come from src/data/seoRoutes.json. Verify actual HTTP status separately from HTML redirects. The GitHub Pages build pre-renders only indexable routes from the public React render, with no external requests or forms in the snapshot. Run the pre-rendered SEO contract before publication. Keep browser performance measurements separate from real-user CWV and registration of analytics goals separate from client event implementation.

## Языковой стандарт публичного сайта

- Пишите по-русски, утвердительно, позитивно и конкретно. Убирайте самостоятельную частицу «не», длинное тире, англицизмы, иностранные слова и необоснованную латиницу. Используйте «ИИ» и утверждённые названия «НейроРешения», «Грузовой Экспресс» и названия продуктов из действующей коммерческой линейки.
- Проверяйте видимый текст, меню, кнопки, формы, подсказки, ошибки, всплывающие окна, метаданные, альтернативные описания, структурированные данные и формируемые PDF. Сверяйте исходники, фактический рендер и динамические состояния. Сохраняйте маршруты, технические ключи, интеграции, цены, факты, дизайн и юридический смысл.
- Сохраняйте официальное стороннее название, технический идентификатор или дословную юридическую формулировку в публичном тексте после согласования владельцем точного вхождения. Фиксируйте страницу, поле, текст, основание, дату и согласовавшего в реестре исключений.
- К проверке GitHub Actions добавляйте смысловую редактуру и реестр замен. Публикация требует устранения замечаний, повторной проверки и окончательной приёмки собственником.
