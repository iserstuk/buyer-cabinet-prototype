import { formatKopecks, plural } from "@/lib/format";
import { PAYMENT_META } from "@/lib/statuses";
import type { RequestView } from "@/lib/types";
import {
  Badge,
  Card,
  CardTitle,
  DownloadIcon,
  Dot,
  Field,
} from "./ui";

/**
 * Итог по заявке.
 *
 * Ключевой момент из ТЗ: отсутствие предложения по одной позиции не должно
 * читаться как бесплатный товар. Поэтому итог подписан не «Итого», а
 * «Итого по 9 из 10 позиций», рядом стоит явная плашка о том, что сумма
 * предварительная, и объяснено, что будет с десятой позицией.
 */
function TotalsCard({ view }: { view: RequestView }) {
  const { counts, totals } = view;

  /**
   * Пока не подобрано ничего, сумма не показывается вовсе.
   * «0,00 ₽» крупным шрифтом покупатель читает как «бесплатно» или как
   * сбой — это ровно та ошибка, от которой предостерегает задание.
   */
  if (counts.matched === 0) {
    return (
      <Card className="p-5">
        <CardTitle>Сумма заявки</CardTitle>
        <p className="pretty mt-3 text-[15px] font-medium leading-snug text-ink-700">
          Пока не рассчитана
        </p>
        <p className="pretty mt-2 text-[13px] leading-snug text-ink-500">
          Мы подбираем товары у поставщиков. Как только появятся цены, здесь
          будет предварительная сумма, а затем счёт.
        </p>
        <p className="nums mt-3 text-[13px] text-ink-400">
          В заявке {counts.total}{" "}
          {plural(counts.total, "позиция", "позиции", "позиций")}
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <CardTitle>
        {totals.isPreliminary ? "Предварительный итог" : "Итог по заявке"}
      </CardTitle>

      <p className="mt-3 text-[13px] text-ink-500">
        {totals.isPreliminary ? (
          <>
            По {counts.matched} из {counts.total}{" "}
            {plural(counts.total, "позиции", "позиций", "позиций")}
          </>
        ) : (
          <>Все {counts.total} позиций подобраны</>
        )}
      </p>

      <p className="nums mt-1 text-[30px] font-semibold leading-tight tracking-tight text-ink-900">
        {formatKopecks(totals.matchedKopecks)}&nbsp;₽
      </p>

      {totals.isPreliminary && (
        <div className="mt-4 rounded-[8px] border border-warn-200 bg-warn-50 p-3">
          <p className="pretty text-[12.5px] leading-snug text-warn-700">
            <strong className="font-semibold">Сумма ещё не окончательная.</strong>{" "}
            {counts.pending}{" "}
            {plural(counts.pending, "позиция", "позиции", "позиций")} без цены:
            мы подбираем товар у поставщиков. В этот итог и в счёт она не
            входит — когда подберём, выставим на неё отдельный счёт.
          </p>
        </div>
      )}

      <p className="pretty mt-3 text-[12px] leading-snug text-ink-400">
        Учебная сумма, НДС отдельно не начисляется.
      </p>
    </Card>
  );
}

/**
 * Счёт. Кнопка ведёт на обработчик, который отдаёт настоящий PDF
 * с Content-Disposition: attachment — файл скачивается, а не открывается.
 */
function InvoiceCard({ view }: { view: RequestView }) {
  const payment = PAYMENT_META[view.payment];

  if (view.invoice === null) {
    return (
      <Card className="p-5">
        <CardTitle>Счёт</CardTitle>
        <div className="mt-3 flex items-center gap-2">
          <Dot tone="neutral" />
          <p className="text-[14px] font-medium text-ink-700">
            {payment.label}
          </p>
        </div>
        <p className="pretty mt-2 text-[13px] leading-snug text-ink-500">
          {payment.description}
        </p>
      </Card>
    );
  }

  const paid = view.payment === "received";

  return (
    <Card className="p-5">
      <CardTitle>Счёт</CardTitle>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="nums text-[15px] font-semibold text-ink-900">
          № {view.invoice.number}
        </p>
        <Badge tone={paid ? "success" : "attention"}>
          <Dot tone={paid ? "success" : "attention"} />
          {payment.label}
        </Badge>
      </div>

      <p className="pretty mt-2 text-[13px] leading-snug text-ink-500">
        {payment.description}
      </p>

      <a
        href={view.invoice.downloadUrl}
        download
        className="tactile mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-accent-600 px-4 py-3 text-[14px] font-semibold text-white hover:bg-accent-700 lift-shadow"
      >
        <DownloadIcon className="size-4" />
        Скачать счёт (PDF)
      </a>

      <p className="pretty mt-2.5 text-center text-[12px] leading-snug text-ink-400">
        Учебный документ. Реквизиты вымышленные, оплате не подлежит.
      </p>
    </Card>
  );
}

/** Реквизиты плательщика — ТЗ просит показать их наравне с номером заявки. */
function PayerCard({ view }: { view: RequestView }) {
  const { payer } = view;

  return (
    <Card className="p-5">
      <CardTitle>Плательщик</CardTitle>
      <p className="pretty mt-3 text-[15px] font-semibold leading-snug text-ink-900">
        {payer.name}
      </p>

      <dl className="mt-1 divide-y divide-ink-100">
        <Field label="ИНН" value={payer.inn} mono />
        <Field label="КПП" value={payer.kpp} mono />
        <Field label="Адрес" value={payer.address} />
        <Field
          label="Почта для документов"
          value={
            <a
              href={`mailto:${payer.email}`}
              className="tactile inline-block py-0.5 text-accent-600 underline underline-offset-2 hover:text-accent-700"
            >
              {payer.email}
            </a>
          }
        />
      </dl>

      <p className="pretty mt-3 rounded-[8px] bg-ink-50 p-2.5 text-[12px] leading-snug text-ink-500">
        {payer.note}
      </p>
    </Card>
  );
}

/** Куда писать, если покупатель с чем-то не согласен. */
function HelpCard() {
  return (
    <Card className="p-5">
      <CardTitle>Нужны правки</CardTitle>
      <p className="pretty mt-2.5 text-[13px] leading-snug text-ink-500">
        Если подобранный товар не подходит или нужно изменить количество —
        ответьте на письмо менеджера или напишите на{" "}
        <a
          href="mailto:sales@example.com"
          className="text-accent-600 underline underline-offset-2"
        >
          sales@example.com
        </a>
        . Счёт перевыставим.
      </p>
    </Card>
  );
}

export function Sidebar({ view }: { view: RequestView }) {
  return (
    <aside className="flex flex-col gap-4 xl:sticky xl:top-6">
      <TotalsCard view={view} />
      <InvoiceCard view={view} />
      <PayerCard view={view} />
      <HelpCard />
    </aside>
  );
}
