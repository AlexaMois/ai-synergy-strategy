import { useId } from "react";
import { phoneMaxConsentInput, phoneMaxConsentVersion } from "@/lib/phoneMaxConsent";

type Props = { checked?: boolean; onChange?: (checked: boolean) => void };

export default function PhoneMaxConsent({ checked, onChange }: Props) {
  const id = useId();
  if (!phoneMaxConsentVersion) return null;

  return (
    <div className="my-3 space-y-2 text-sm leading-relaxed">
      <label htmlFor={id} className="flex items-start gap-3">
        <input id={id} name={phoneMaxConsentInput} type="checkbox" className="mt-1 shrink-0"
          checked={checked} onChange={(event) => onChange?.(event.currentTarget.checked)} />
        <span>Разрешаю передать мой телефон в закрытый диалог оператора в MAX для ответа на заявку.</span>
      </label>
      <details className="ml-6">
        <summary className="cursor-pointer">Условия передачи телефона</summary>
        <p>Оператор — ИП Моисеева Александра Алексеевна. Получатель — ООО «МАХ», ИНН 9714058267.
          Вместе с номером могут передаваться услуга, страница, дата обучения, время отправки
          и ссылка на закрытую карточку заявки. Эти сведения используются для доставки уведомления
          в закрытый диалог оператора и ответа на обращение. Заявка поступит в систему учёта при любом выборе.</p>
        <p>Рабочее уведомление хранится в диалоге, пока номер нужен для ответа на заявку.
          После закрытия обращения или отзыва согласия уведомление автоматически удаляется.
          Отзыв можно направить на ai@aleksamois.ru.
          Редакция {phoneMaxConsentVersion}.</p>
      </details>
    </div>
  );
}
