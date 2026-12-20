import { PAYMENT_META, PROCESSING_STAGES, stageIndex } from "@/lib/statuses";
import type { RequestView } from "@/lib/types";
import { Badge, Card, CheckIcon, ClockIcon, Dot } from "./ui";

/**
 * Шапка кабинета. Первый экран отвечает на три вопроса покупателя,
 * ровно в этом порядке:
 *   1. это моя заявка? — номер и дата
 *   2. что с ней сейчас? — статус и одна фраза
 *   3. что делать мне? — блок действия
 *
 * Действие вынесено в отдельную полосу и единственное место на странице,
 * где используется янтарный цвет: если подсвечивать им всё подряд,
 * «требуется ваше внимание» перестаёт работать.
 */
export function Hero({ view }: { view: RequestView }) {
  const stage = PROCESSING_STAGES[stageIndex(view.processing)];
  const payment = PAYMENT_META[view.payment];
  const needsAction = view.action?.kind === "pay";

  return (
    <Card className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="text-[13px] text-ink-500">Заявка</p>
            <h1 className="nums mt-0.5 text-[28px] font-semibold leading-tight tracking-tight text-ink-900 sm:text-[32px]">
              №&nbsp;{view.number}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Dot tone="accent" />
              {stage.label}
            </Badge>
            <Badge
              tone={
                payment.tone === "attention"
                  ? "attention"
                  : payment.tone === "success"
                    ? "success"
                    : "neutral"
              }
            >
              <Dot tone={payment.tone} />
              {payment.label}
            </Badge>
          </div>
        </div>

        <p className="pretty mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-700">
          {view.headline}
        </p>

        <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-400">
          <ClockIcon className="size-3.5" />
          Обновлено {view.updatedAt}
        </p>
      </div>

      {view.action && (
        <div
          className={`flex gap-3 border-t px-5 py-4 sm:px-6 ${
            needsAction
              ? "border-warn-200 bg-warn-50"
              : "border-ink-100 bg-ink-50"
          }`}
        >
          <span
            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
              needsAction ? "bg-warn-600 text-white" : "bg-ok-600 text-white"
            }`}
          >
            {needsAction ? (
              <span className="text-[13px] font-bold leading-none">!</span>
            ) : (
              <CheckIcon className="size-3" />
            )}
          </span>

          <div className="min-w-0">
            <p
              className={`text-[14px] font-semibold leading-snug ${
                needsAction ? "text-warn-700" : "text-ink-900"
              }`}
            >
              {view.action.title}
            </p>
            <p
              className={`pretty mt-1 text-[13px] leading-snug ${
                needsAction ? "text-warn-700/90" : "text-ink-500"
              }`}
            >
              {view.action.description}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
