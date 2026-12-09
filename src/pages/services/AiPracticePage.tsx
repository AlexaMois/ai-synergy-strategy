import { useEffect, useRef, useState, type FormEvent } from "react";
import PhoneMaxConsent from "@/components/PhoneMaxConsent";
import { phoneMaxConsentInput, phoneMaxConsentPayload } from "@/lib/phoneMaxConsent";
import { Link } from "react-router-dom";
import PillButton from "@/components/PillButton";
import Footer from "@/components/Footer";
import { submitForm } from "@/lib/formsClient";
import "./ai-practice.css";

const COURSE = "NR-COURSE-2026-12-14";
const PATH = "/services/ai-practice";
const DEADLINE = Date.parse("2026-12-14T18:30:00+07:00");
const TITLE = "Искусственный интеллект: от первого запроса до собственного цифрового помощника";
const FORM_NAME = "Обучение · предварительная бронь 14 декабря 2026";

const channels: Record<string, string> = {
  max: "MAX", vk: "ВКонтакте", college: "Техникум", opora: "ОПОРА РОССИИ",
  kritbi: "КРИТБИ", mybusiness: "Мой бизнес", dk: "Деловой квартал",
  clients: "Клиенты", alumni: "Выпускники", tenchat: "ТенЧат",
  site: "Сайт", city: "Городские сообщества", vkads: "Реклама ВКонтакте",
};
const outcomes = [
  ["Настроенный аккаунт выбранного сервиса ИИ", "Разберётесь в доступных сервисах и тарифах, подключите инструмент и выполните первую рабочую задачу."],
  ["Библиотека лайфхаков по работе с ИИ", "Практические приёмы для профессиональных и повседневных задач."],
  ["ИИ-агент «Промпт-инженер»", "Готовый помощник для формулирования и улучшения запросов, с настройкой в пределах возможностей выбранного сервиса и тарифа."],
  ["Паспорт цифрового рабочего места", "Заполните документ с задачами, функциями, знаниями и правилами работы помощника."],
  ["Персональный цифровой помощник", "Самостоятельно настроите помощника по паспорту под свою профессию и проверите его на конкретной задаче."],
  ["Практические инструкции и общий чат", "Материалы курса и разбор профессиональных задач с 14 по 22 декабря."],
];
const lessons = [
  ["14", "Понедельник", "ИИ как рабочий инструмент", "Выбор сервиса, настройка аккаунта, постановка задач. Первая рабочая задача и агент «Промпт-инженер»."],
  ["15", "Вторник", "Проверка информации и безопасность", "Проверка ответов по первоисточникам, выявление ошибок, защита данных."],
  ["16", "Среда", "Поиск, исследования, таблицы и расчёты", "Сравнительная таблица и проверенный аналитический вывод."],
  ["21", "Понедельник", "Тексты, деловая переписка и документы", "Подготовка рабочего документа и проверка его содержания по исходным данным."],
  ["22", "Вторник", "Визуализация и цифровой помощник", "Презентация, заполнение паспорта и настройка персонального помощника."],
];

function BookingForm() {
  const active = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [recordId, setRecordId] = useState("");
  const confirmationHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "sent" && confirmationHeading.current) {
      confirmationHeading.current.focus({ preventScroll: true });
      confirmationHeading.current.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || status === "sent") return;
    if (Date.now() >= DEADLINE) {
      setError("Приём заявок на этот поток завершён.");
      return;
    }
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const rawPhone = String(data.get("phone") ?? "").trim();
    const digits = rawPhone.replace(/\D/g, "");
    const phone = digits.length === 10 ? "+7" + digits :
      digits.length === 11 && /^[78]/.test(digits) ? "+7" + digits.slice(1) : "";
    const profession = String(data.get("profession") ?? "").trim();
    const task = String(data.get("task") ?? "").trim();
    if (!name || name.length > 150 || !phone || !/^[+\d()\s-]+$/.test(rawPhone) ||
      profession.length > 150 || task.length > 1000 || data.get("consent") !== "on") {
      setError("Проверьте имя, российский номер телефона, длину текста и согласие.");
      return;
    }
    const channelKey = new URLSearchParams(window.location.search).get("utm_source")?.toLowerCase() || "";
    const channel = Object.prototype.hasOwnProperty.call(channels, channelKey) ? channels[channelKey] : "";
    const request = [
      COURSE, TITLE, "Поток 14–22 декабря 2026. Цена 19 990 ₽. Запрос предварительной брони.",
      "Подтвердить наличие места или включить в лист ожидания. Оплату согласовать отдельно.",
      profession ? "Профессия или должность: " + profession : "",
      task ? "Рабочая задача: " + task : "",
      channel ? "Рекламный канал: " + channel : "",
    ].filter(Boolean).join("\n");
    active.current = true;
    setError("");
    setStatus("sending");
    try {
      const result = await submitForm("short-lead", {
        name, phone, offerId: "expert-training", format: "training", sourcePath: PATH,
        formName: FORM_NAME, task: request, consent: true,
        ...phoneMaxConsentPayload(data.get(phoneMaxConsentInput) === "on"),
        website: String(data.get("website") ?? ""),
      });
      if (result.ok && result.recordId) {
        setRecordId(result.recordId);
        setStatus("sent");
      } else {
        setError("Отправка заявки временно недоступна. Повторите попытку или напишите на ai@aleksamois.ru.");
        setStatus("idle");
      }
    } catch {
      setError("Отправка заявки временно недоступна. Повторите попытку или напишите на ai@aleksamois.ru.");
      setStatus("idle");
    } finally { active.current = false; }
  }

  if (status === "sent") return (
    <div className="ap-confirmation" role="status">
      <h3 ref={confirmationHeading} tabIndex={-1}>Заявка на бронирование принята</h3>
      <p>Номер заявки: {recordId}.</p>
      <p>Организатор свяжется с вами, подтвердит наличие места и сообщит порядок оплаты. При полной группе предложит лист ожидания.</p>
    </div>
  );

  return (
    <form className="ap-form" onSubmit={submit} aria-busy={status === "sending"}>
      <label className="ap-field">Фамилия, имя, отчество
        <input name="name" autoComplete="name" required maxLength={150} placeholder="Ваше имя" />
      </label>
      <label className="ap-field">Телефон
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} placeholder="+7 (___) ___-__-__" />
      </label>
      <label className="ap-field">Профессия или должность
        <input name="profession" autoComplete="organization-title" maxLength={150} placeholder="По желанию" />
      </label>
      <label className="ap-field">Какую задачу хотите решать с ИИ?
        <textarea name="task" rows={3} maxLength={1000} placeholder="По желанию" />
      </label>
      <p className="ap-note">Опишите задачу в общих словах, без личных и конфиденциальных данных.</p>
      <div className="ap-trap" aria-hidden="true"><label>Сайт<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="ap-check">
        <input id="ap-consent" type="checkbox" name="consent" required />
        <label htmlFor="ap-consent">Даю согласие на обработку персональных данных для записи на курс.</label>
      </div>
      <p className="ap-note"><Link to="/legal/consent" target="_blank" rel="noopener noreferrer">Текст согласия на обработку персональных данных</Link></p>
      <PhoneMaxConsent />
      {error && <p className="ap-error" role="alert">{error}</p>}
      <PillButton type="submit" disabled={status === "sending"}>{status === "sending" ? "Отправляем заявку…" : "Забронировать место"}</PillButton>
      <p className="ap-note">Предварительное бронирование без оплаты.</p>
    </form>
  );
}

function WinterCrystal() {
  return <svg className="ap-crystal" viewBox="0 0 360 360" aria-hidden="true" focusable="false">
    <defs>
      <filter id="ap-crystal-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" /></filter>
      <g id="ap-crystal-arm"><path d="M180 180V38 M180 75l-25-25 M180 75l25-25 M180 117l-40-40 M180 117l40-40 M180 149l-21-21 M180 149l21-21 M180 38l-8 12 8 12 8-12Z" /></g>
    </defs>
    <g fill="none" stroke="#93dce3" strokeWidth="1" opacity=".36"><circle cx="180" cy="180" r="154" /><circle cx="180" cy="180" r="141" strokeDasharray="1 7" /><ellipse cx="180" cy="180" rx="172" ry="78" transform="rotate(32 180 180)" /><ellipse cx="180" cy="180" rx="172" ry="78" transform="rotate(-32 180 180)" /></g>
    <g fill="none" stroke="#3DDCE8" strokeWidth="5" strokeLinecap="round" filter="url(#ap-crystal-glow)" opacity=".8">{[0,60,120,180,240,300].map(angle=><use key={angle} href="#ap-crystal-arm" transform={`rotate(${angle} 180 180)`} />)}</g>
    <g fill="none" stroke="#d7fbff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">{[0,60,120,180,240,300].map(angle=><use key={angle} href="#ap-crystal-arm" transform={`rotate(${angle} 180 180)`} />)}<path d="M180 144l31 18v36l-31 18-31-18v-36Z M180 162l16 9v18l-16 9-16-9v-18Z M180 144v72 M149 162l62 36 M211 162l-62 36" /></g>
    <g fill="#e1fcff"><circle cx="34" cy="105" r="3" /><circle cx="322" cy="95" r="3" /><circle cx="310" cy="263" r="3" /><circle cx="93" cy="306" r="2" /></g>
  </svg>;
}

function WinterSnow() {
  return <div className="ap-snow" aria-hidden="true">{Array.from({ length: 28 }, (_, i) =>
    <span key={i} style={{ left: `${(i * 37 + 3) % 98}%`, top: `${(i * 23) % 100}%`, animationDelay: `-${i * 1.7}s`, animationDuration: `${17 + i % 12}s`, fontSize: i % 5 === 0 ? 13 : 9 }}>{i % 5 === 0 ? "❄" : "·"}</span>
  )}</div>;
}

export default function AiPracticePage() {
  const [closed, setClosed] = useState(() => Date.now() >= DEADLINE);
  useEffect(() => {
    const check = () => setClosed(Date.now() >= DEADLINE);
    const timer = window.setInterval(check, 60000);
    window.addEventListener("focus", check);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", check); };
  }, []);
  return <>
    <main className="ai-practice">
      <nav className="ap-crumb" aria-label="Хлебные крошки"><Link to="/">Главная</Link><span aria-hidden="true"> · </span><Link to="/services/digital-tools-program">Обучение</Link><span aria-hidden="true"> · </span><span aria-current="page">Практический курс</span></nav>
      <section className="ap-hero" aria-labelledby="ap-title">
        <WinterSnow />
        <div className="ap-hero-layout">
          <div className="ap-hero-copy">
            <p className="ap-tag">Очный декабрьский курс · Красноярск</p>
            <h1 id="ap-title" aria-label={TITLE}><span className="ap-hatted">И</span>скусственный интеллект: от первого запроса до <span className="ap-title-accent">собственного цифрового помощника</span></h1>
            <p className="ap-intro">Пять практических занятий в компьютерном классе. Освойте ИИ и создайте цифрового помощника под свою профессию.</p>
            {closed ? <p className="ap-hero-note">Приём заявок на этот поток завершён.</p> : <>
              <PillButton href="#booking">Забронировать место</PillButton>
              <p className="ap-hero-note">Предварительное бронирование без оплаты</p>
            </>}
          </div>
          <WinterCrystal />
        </div>
        <div className="ap-facts">
          <div><b>19 990 ₽</b><span>Полный курс</span></div>
          <div><b>12</b><span>Мест для взрослых</span></div>
          <div><b>14–22</b><span>Декабря 2026 года</span></div>
          <div><b>20</b><span>Академических часов</span></div>
        </div>
      </section>
      <section className="ap-section ap-two" aria-labelledby="ap-results">
        <div className="ap-results-heading"><div><p className="ap-kicker">Практический результат</p><h2 id="ap-results">Что вы получите к <span className="ap-hatted">22</span> декабря</h2></div><p>Рабочие инструменты и навыки, которые останутся у вас после курса.</p></div>
        <div className="ap-items">{outcomes.map(([title, detail]) => <div key={title}><strong>{title}</strong><p>{detail}</p></div>)}</div>
      </section>
      <section className="ap-section ap-two" aria-labelledby="ap-program">
        <div><h2 id="ap-program">Программа пяти занятий</h2><p>18:30–21:45 по красноярскому времени. В каждом занятии 4 академических часа и 15 минут перерыва.</p></div>
        <ol className="ap-lessons">{lessons.map(([day, weekday, title, detail]) => <li key={day}>
          <div><time dateTime={"2026-12-" + day}>{day} дек.</time><span>{weekday}</span></div>
          <div><strong>{title}</strong><p>{detail}</p></div>
        </li>)}</ol>
      </section>
      <section className="ap-section ap-two" aria-labelledby="ap-format">
        <h2 id="ap-format">Как проходит обучение</h2>
        <div><p>Преподаватель показывает рабочий сценарий. Каждый участник выполняет задания за компьютером в собственном аккаунте. Подходит для освоения с нуля и для тех, кто уже использует ИИ.</p>
          <p><strong>Преподаватель:</strong> Татьяна Матчина.<br /><strong>Место:</strong> компьютерный класс техникума, Красноярск, ул. Аэровокзальная, 2И.<br /><strong>Итоговый документ:</strong> сертификат.</p>
          <p>При пропуске занятия материалы и задание передаются в общем чате для самостоятельной отработки. Возможные расходы на подписку уточняются до оплаты курса.</p>
        </div>
      </section>
      <section className="ap-booking" id="booking" aria-labelledby="ap-booking-title">
        <div><h2 id="ap-booking-title">{closed ? "Набор завершён" : "Забронируйте место"}</h2><p className="ap-price">19 990 ₽</p>
          {closed ? <p>Приём заявок на декабрьский поток завершён.</p> : <><p>Оставьте контакты для предварительного бронирования. Организатор свяжется с вами, подтвердит наличие места и сообщит порядок оплаты.</p><p><strong>12 мест · Старт 14 декабря</strong></p><p className="ap-note">Окончательное участие подтверждается после оплаты.</p></>}
        </div>
        {!closed && <BookingForm />}
      </section>
    </main>
    <Footer showContact={false} />
  </>;
}
