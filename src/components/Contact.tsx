import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import PillButton from "@/components/PillButton";
import { Link } from "react-router-dom";
import { useMobileAnimations } from "@/hooks/use-mobile-animations";
import { submitForm } from "@/lib/formsClient";
import { toast } from "sonner";
import { trackFormSubmission } from "@/utils/analytics";
import { readContactIntent, readIndustryContext, setContactIntent, INTENT_EVENT, intentTask, type ContactIntent, type IndustryContext } from "@/lib/contactIntent";
import { useLocation, useNavigate } from "react-router-dom";
import { caseForPath } from "@/data/caseStudies";
import { budgetOptions, readyForCallOptions, labelOf } from "@/components/diagnostic/diagnosticConfig";

// Format phone number as +7 (XXX) XXX-XX-XX
const formatPhoneNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  
  // Remove leading 8 or 7, we'll add +7 prefix
  let cleaned = digits;
  if (cleaned.startsWith('8') || cleaned.startsWith('7')) {
    cleaned = cleaned.slice(1);
  }
  
  // Limit to 10 digits (without country code)
  cleaned = cleaned.slice(0, 10);
  
  // Build formatted string
  let formatted = '+7';
  if (cleaned.length > 0) {
    formatted += ' (' + cleaned.slice(0, 3);
  }
  if (cleaned.length >= 3) {
    formatted += ') ' + cleaned.slice(3, 6);
  } else if (cleaned.length > 0) {
    formatted += ')';
  }
  if (cleaned.length >= 6) {
    formatted += '-' + cleaned.slice(6, 8);
  }
  if (cleaned.length >= 8) {
    formatted += '-' + cleaned.slice(8, 10);
  }
  
  return formatted;
};

const phoneRegex = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const CONTACT_CONTEXT_EVENT = "aleksamois:contact-context";

const optionalText = (max: number) => z.string().trim().max(max, `Максимум ${max} символов`).optional().or(z.literal(""));

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Обязательное поле").max(100, "Максимум 100 символов"),
  company: optionalText(100),
  industry: optionalText(100),
  phone: z.string().regex(phoneRegex, "Введите номер в формате +7 (XXX) XXX-XX-XX"),
  email: z.string().trim().email("Введите корректный email").max(255, "Максимум 255 символов").optional().or(z.literal("")),
  comment: z.string().trim().min(1, "Опишите задачу").max(1000, "Максимум 1000 символов"),
  budget: optionalText(100),
  readyForCall: optionalText(100),
  consent: z.boolean().refine(val => val === true, "Необходимо согласие на обработку данных")
});

type ContactFormData = z.infer<typeof contactSchema>;

type ContactContext = IndustryContext;

// Only published paths: never copy search parameters or treat a page visit as a product choice.
const servicePages: ReadonlyMap<string, readonly [string, string]> = new Map<string, [string, string]>([
  ["/services/avtomatizaciya-transportnoy-kompanii", ["Автоматизация транспортной компании", "Транспорт"]],
  ["/services/avtomatizaciya-proizvodstva", ["Автоматизация производства с помощью ИИ", "Производство"]],
  ["/services/avtomatizaciya-stroitelstva", ["Автоматизация строительства: расчёт закупки материалов", "Строительство"]],
  ["/services/avtomatizaciya-otdela-prodazh", ["Автоматизация отдела продаж и обработки заявок", ""]],
  ["/services/avtomatizaciya-biznes-processov", ["Автоматизация бизнеса в Красноярске", ""]],
  ["/services/vnedrenie-ii-v-biznes", ["Внедрение ИИ в бизнес: Красноярск и Россия", ""]],
  ["/ai-agents/custom", ["Разработка ИИ-агентов под ключ для бизнеса", ""]],
  ["/mini-agents/fleet-docs-maintenance", ["Контроль ТО автопарка и документов транспорта", "Транспорт"]],
  ["/mini-agents/management-dashboards", ["Управленческая панель на данных компании", ""]],
]);

export const buildContactSubmission = (data: ContactFormData, currentContext: ContactContext | null, honeypot: string, intent: ContactIntent | null = null, caseName?: string, pagePath = "") => {
  const contactContext = intent?.context !== undefined ? intent.context : currentContext;
  const route = pagePath.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  const service = servicePages.get(route);
  const industry = data.industry?.trim() || contactContext?.industry?.trim() || service?.[1] || "";
  return ({
  name: data.name.trim(),
  phone: data.phone,
  email: data.email?.trim() || '',
  company: data.company?.trim() || '',
  industry,
  task: [
    caseName ? `Просмотренный кейс: ${caseName}` : '',
    intentTask(intent),
    service && !intent?.offerId ? `Услуга на странице: ${service[0]}\nСтраница услуги: ${route}/` : "",
    industry && service && !data.industry?.trim() && !contactContext?.industry?.trim() ? "Отрасль определена по странице, уточнить при контакте." : "",
    data.comment.trim(),
    intent && data.budget ? `Бюджет: ${labelOf(budgetOptions, data.budget)}` : "",
    intent && data.readyForCall ? `Готовность к разговору: ${labelOf(readyForCallOptions, data.readyForCall)}` : "",
    contactContext?.industry ? `Выбранная отрасль: ${contactContext.industry}` : '',
    contactContext?.topic ? `Тема вопроса: ${contactContext.topic}` : '',
    contactContext?.question ? `Выбранный вопрос: ${contactContext.question}` : '',
  ].filter(Boolean).join('\n\n'),
  selectedIndustry: contactContext?.industry || '',
  selectedQuestion: contactContext?.question || '',
  selectedQuestionTopic: contactContext?.topic || '',
  formName: intent?.offerLabel || (intent?.kind === 'onsite' ? 'Экспертная консультация по цифровому развитию бизнеса · 8 000 ₽' : 'Форма обратной связи'),
  ...(intent?.offerId ? {offerId:intent.offerId,format:intent.format||'connect',licensePlan:intent.licensePlan,sourcePath:intent.sourcePath} : {}),
  consent: true,
  website: honeypot,
  });
};

interface ContactProps {
  sectionId?: string;
  defaultComment?: string;
}

const Contact = ({ defaultComment = "", sectionId = "contact" }: ContactProps) => {
  const location = useLocation();
  const navigate=useNavigate();
  const isStartPage = location.pathname.replace(/\/$/, "") === "/start";
  const isHomePage = location.pathname === "/";
  const currentCase = caseForPath(location.pathname);
  const [intent, setIntent] = useState<ContactIntent | null>(null);
  const intentRef=useRef<ContactIntent|null>(null);
  const sendingRef = useRef(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactContext, setContactContext] = useState<ContactContext | null>(null);
  const autoIndustryRef = useRef("");
  const autoCommentRef = useRef("");
  
  const {
    ref,
    getStaggeredClass
  } = useMobileAnimations({
    threshold: 0.2,
    revealAfterMs: 2000
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
    watch
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      company: "",
      industry: "",
      phone: "+7",
      email: "",
      comment: defaultComment,
      consent: false
    }
  });

  const consentValue = watch("consent");
  const phoneValue = watch("phone");

  const readContactContext = () => {
    const next = readIndustryContext();
    const industry = next?.industry || "";
    const previous = autoIndustryRef.current;
    const current = getValues("industry") || "";
    setContactContext(next);
    if (!current || current === previous) {
      setValue("industry", industry, { shouldValidate: false });
      autoIndustryRef.current = industry;
    }
  };

  useEffect(() => {
    readContactContext();
    window.addEventListener(CONTACT_CONTEXT_EVENT, readContactContext);
    return () => window.removeEventListener(CONTACT_CONTEXT_EVENT, readContactContext);
  }, []);

  useEffect(() => {
    const update = () => {
      const next = readContactIntent();
      const active=isStartPage || (isHomePage && next?.kind === "onsite" && next.sourcePath === "/") ? next : null;
      intentRef.current=active;
      setIntent(active);
      if (isStartPage && next?.process && (!getValues("comment") || getValues("comment")===autoCommentRef.current)) {
        const value = next.process.slice(0, 1000);
        setValue("comment", value, { shouldValidate: false });
        autoCommentRef.current = value;
      } else if (autoCommentRef.current && getValues("comment") === autoCommentRef.current) {
        setValue("comment", "", { shouldValidate: false });
        autoCommentRef.current = "";
      }
      setIsSubmitted(false);
      sendingRef.current = false;
    };
    update();
    window.addEventListener(INTENT_EVENT, update);
    return () => window.removeEventListener(INTENT_EVENT, update);
  }, [isStartPage, isHomePage, setValue, getValues]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setValue("phone", formatted, { shouldValidate: true });
  };

  // Honeypot state - hidden from users, bots will fill it
  const [honeypot, setHoneypot] = useState("");

  const onSubmit = async (data: ContactFormData) => {
    if (sendingRef.current || isSubmitted) return;
    sendingRef.current = true;
    setIsSubmitting(true);
    
    try {
      // Персональные данные уходят только в CRM (Bpium). В MAX — только номер записи.
      const result = await submitForm('short-lead', buildContactSubmission(data, contactContext, honeypot, intentRef.current, currentCase?.client, location.pathname));

      if (!result.ok) {
        toast.error(result.error || "Произошла ошибка при отправке. Попробуйте ещё раз.");
        setIsSubmitting(false);
        sendingRef.current = false;
        return;
      }


      setIsSubmitting(false);
      setContactIntent(null);
      setIsSubmitted(true);
      if (result.recordId && !result.duplicate) trackFormSubmission('contact');
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Произошла ошибка при отправке. Попробуйте ещё раз.");
      setIsSubmitting(false);
      sendingRef.current = false;
    }
  };

  if (isSubmitted) {
    return (
      <section id={sectionId} ref={ref} className="relative py-10 md:py-16 lg:py-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto text-center">
            <div className={`p-8 sm:p-12 rounded-3xl bg-card shadow-elevated ${getStaggeredClass(1, 'animate-scale-in')}`}>
              <h2 className="section-title mb-4">
                Спасибо, <span className="font-semibold">я свяжусь с вами</span>
              </h2>
              <p className="text-foreground">
                Обычно отвечаю в течение 24 часов в рабочие дни.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={sectionId} data-compact-contact ref={ref} className="relative py-10 md:py-16 lg:py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Двухколоночный макет */}
          <div className="grid grid-cols-1 lg:grid-cols-[40%_60%] gap-8 lg:gap-12">
            {/* Левая колонка - текст */}
            <div className={`${getStaggeredClass(1, 'animate-fade-in-up')}`}>
              <h2 className="section-title mb-4">
                Расскажите, <span className="font-semibold">какую задачу хотите решить</span>
              </h2>
              <p className="text-foreground text-lg">
                Расскажите, где сотрудники тратят время, возникают ошибки или теряются заявки.
                Уточним исходные данные, ожидаемый результат и ограничения, затем предложим
                ближайший шаг.
              </p>
            </div>

            {/* Правая колонка - форма */}
            <form 
              onSubmit={handleSubmit(onSubmit)} 
              className={`p-6 sm:p-8 rounded-3xl bg-card shadow-elevated ${getStaggeredClass(2, 'animate-fade-in-up')}`}
            >
            {currentCase && <p className="mb-6 border-b border-border pb-4 text-sm text-muted-foreground">Похожая задача · {currentCase.client}</p>}
            {(isStartPage || isHomePage) && intent && <div data-commercial-intent={intent.offerId||"legacy"} className="mb-6 border-b border-border pb-4">
              <p className="font-semibold text-foreground">{intent.offerLabel || (intent.kind === "onsite" ? "Экспертная консультация по цифровому развитию бизнеса · 8 000 ₽" : "Обсуждение внедрения")}</p>
              {intent.assessment && <p className="mt-2 text-sm text-muted-foreground">К обращению приложен результат вашей проверки.</p>}
              <PillButton size="sm" variant="outline-dark" onClick={() => {setContactIntent(null); if(isStartPage && new URLSearchParams(location.search).has("offer")) navigate("/start#contact",{replace:true});}} className="mt-3">Обычное обращение</PillButton>
            </div>}
            {intent?.kind === "onsite" && <div className="mb-6">
              <Label htmlFor="contact-consultation-format">Формат консультации <span aria-hidden="true">*</span></Label>
              <select id="contact-consultation-format" required value={intent.format === "onsite" || intent.format === "online" ? intent.format : ""} onChange={event => setContactIntent({ ...intent, format: event.target.value || "consultation" })} className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-foreground">
                <option value="">Выберите формат</option>
                <option value="online">Онлайн</option>
                <option value="onsite">Выезд в Красноярске</option>
              </select>
            </div>}
            {isStartPage && intent && <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div><Label htmlFor="contact-budget">Бюджет (необязательно)</Label><select id="contact-budget" {...register("budget")} className="w-full mt-2 rounded-md border border-input bg-background px-3 py-2 text-foreground"><option value="">Не указывать</option>{budgetOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></div>
              <div><Label htmlFor="contact-call">Готовность к разговору (необязательно)</Label><select id="contact-call" {...register("readyForCall")} className="w-full mt-2 rounded-md border border-input bg-background px-3 py-2 text-foreground"><option value="">Не указывать</option>{readyForCallOptions.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></div>
            </div>}
            <div className="space-y-1.5 mb-3 sm:mb-4">
              <Label htmlFor="comment" className="text-foreground">
                Описание задачи <span className="text-primary">*</span>
              </Label>
              <Textarea
                id="comment"
                placeholder="Что сейчас отнимает время, мешает работе или приводит к лишним расходам?"
                rows={3}
                {...register("comment")}
                className={errors.comment ? "border-destructive" : ""}
              />
              {errors.comment && (
                <p className="text-sm text-destructive">{errors.comment.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
              {/* Имя */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">
                  Имя <span className="text-primary">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Ваше имя"
                  {...register("name")}
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              {/* Телефон */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-foreground">
                  Телефон <span className="text-primary">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+7"
                  value={phoneValue}
                  onChange={handlePhoneChange}
                  className={errors.phone ? "border-destructive" : ""}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                )}
              </div>

              {/* Компания */}
              <div className="space-y-2">
                <Label htmlFor="company" className="text-foreground">
                  Компания
                </Label>
                <Input
                  id="company"
                  placeholder="Название компании"
                  {...register("company")}
                  className={errors.company ? "border-destructive" : ""}
                />
                {errors.company && (
                  <p className="text-sm text-destructive">{errors.company.message}</p>
                )}
              </div>

              {/* Отрасль */}
              <div className="space-y-2">
                <Label htmlFor="industry" className="text-foreground">
                  Отрасль
                </Label>
                <Input
                  id="industry"
                  placeholder="Сфера деятельности"
                  {...register("industry")}
                  className={errors.industry ? "border-destructive" : ""}
                />
                {errors.industry && (
                  <p className="text-sm text-destructive">{errors.industry.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email" className="text-foreground">
                  Электронная почта
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Рабочая почта"
                  {...register("email")}
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>
            </div>

            {/* Honeypot field - hidden from users, catches bots */}
            <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                name="website"
                type="text"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* Чекбокс и кнопка в одну строку на десктопе */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent"
                    checked={consentValue}
                    onCheckedChange={(checked) => setValue("consent", checked as boolean, { shouldValidate: true })}
                    className={errors.consent ? "border-destructive" : ""}
                  />
                  <Label htmlFor="consent" className="text-sm text-foreground leading-relaxed cursor-pointer">
                    Я согласен(а) с{" "}
                    <Link to="/legal/consent" className="text-primary hover:underline">
                      условиями обработки персональных данных
                    </Link>
                    . Данные обрабатываются в соответствии с политикой обработки персональных данных.
                  </Label>
                </div>
                {errors.consent && (
                  <p className="text-sm text-destructive mt-2">{errors.consent.message}</p>
                )}
              </div>

              <PillButton
                type="submit"
                variant="dark"
                disabled={isSubmitting}
                className="w-full md:w-auto justify-between md:justify-center shrink-0"
              >
                {isSubmitting ? "Отправка..." : "Обсудить задачу"}
              </PillButton>
            </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
