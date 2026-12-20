import { PROCESSING_STAGES, stageIndex } from "@/lib/statuses";
import type { ProcessingStage } from "@/lib/types";
import { Card, CardTitle, CheckIcon } from "./ui";

/**
 * Шкала обработки заявки. Показывает ровно три вещи, которые просит ТЗ:
 * что пройдено, что происходит сейчас и что будет дальше.
 *
 * Оплаты здесь нет намеренно — она на отдельной плашке. Если смешать,
 * покупатель читает «мы на этапе оплаты» как наш статус, хотя это его шаг.
 */
export function StatusTrack({ current }: { current: ProcessingStage }) {
  const currentIndex = stageIndex(current);

  return (
    <Card className="p-5 sm:p-6">
      <CardTitle>Обработка заявки</CardTitle>

      <ol className="mt-5 flex flex-col gap-0 md:flex-row md:gap-0">
        {PROCESSING_STAGES.map((stage, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          const last = i === PROCESSING_STAGES.length - 1;

          return (
            <li
              key={stage.key}
              className="relative flex gap-3 md:flex-1 md:flex-col md:gap-0"
            >
              {/* Кружок и соединительные линии */}
              <div className="flex flex-col items-center md:w-full md:flex-row">
                {/* левая половина линии — только на десктопе и не у первого */}
                <span
                  aria-hidden="true"
                  className={`hidden h-0.5 flex-1 md:block ${
                    i === 0
                      ? "bg-transparent"
                      : done || active
                        ? "bg-accent-500"
                        : "bg-ink-200"
                  }`}
                />

                <span
                  className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-semibold ${
                    done
                      ? "border-accent-500 bg-accent-500 text-white"
                      : active
                        ? "border-accent-500 bg-white text-accent-600"
                        : "border-ink-200 bg-white text-ink-400"
                  }`}
                >
                  {done ? (
                    <CheckIcon className="size-3.5" />
                  ) : active ? (
                    <span className="size-2 rounded-full bg-accent-500" />
                  ) : (
                    <span className="nums">{i + 1}</span>
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className={`hidden h-0.5 flex-1 md:block ${
                    last
                      ? "bg-transparent"
                      : done
                        ? "bg-accent-500"
                        : "bg-ink-200"
                  }`}
                />

                {/* вертикальная линия на мобильном */}
                {!last && (
                  <span
                    aria-hidden="true"
                    className={`w-0.5 flex-1 md:hidden ${
                      done ? "bg-accent-500" : "bg-ink-200"
                    }`}
                  />
                )}
              </div>

              <div className="pb-5 md:px-2 md:pb-0 md:pt-3 md:text-center">
                <p
                  className={`text-[13.5px] font-semibold leading-snug ${
                    active
                      ? "text-accent-700"
                      : done
                        ? "text-ink-700"
                        : "text-ink-400"
                  }`}
                >
                  {stage.label}
                </p>
                {active && (
                  <p className="pretty mt-1.5 text-[13px] leading-snug text-ink-500">
                    {stage.current}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
