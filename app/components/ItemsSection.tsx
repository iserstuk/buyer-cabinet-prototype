import { formatKopecks, plural } from "@/lib/format";
import type { ViewItem } from "@/lib/types";
import { Badge, Card, CardTitle, ClockIcon, MatchArrow } from "./ui";

/**
 * Товарные позиции.
 *
 * Две вёрстки одних и тех же данных: таблица от 1024px и карточки ниже.
 * Горизонтальный скролл таблицы на телефоне отвергнут сразу — названия тут
 * длинные (до 55 символов), в узкой колонке они превращаются в кашу.
 *
 * Связка «позиция покупателя → товар поставщика» показана явно: сверху серым
 * то, что написал покупатель, снизу чёрным то, что подобрали мы. Без этого
 * покупатель не понимает, почему в счёте «Sinikon», когда он просил «НПВХ».
 */

function PendingNote() {
  return (
    <span className="pretty text-[12.5px] leading-snug text-warn-700">
      Цена появится после подбора
    </span>
  );
}

function ItemNames({ item }: { item: ViewItem }) {
  return (
    <div className="min-w-0">
      <p className="pretty text-[12.5px] leading-snug text-ink-500">
        <span className="text-ink-400">Ваша позиция: </span>
        {item.clientName}
      </p>

      {item.supplier ? (
        <div className="mt-1.5 flex gap-1.5">
          <MatchArrow className="mt-0.5 size-3.5 shrink-0 text-accent-500" />
          <div className="min-w-0">
            <p className="pretty text-[14px] font-medium leading-snug text-ink-900">
              {item.supplier.name}
            </p>
            <p className="nums mt-1 text-[12px] leading-none text-ink-400">
              Артикул {item.supplier.sku}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-2">
          <Badge tone="attention">
            <ClockIcon className="size-3.5" />
            Подбираем товар
          </Badge>
        </div>
      )}
    </div>
  );
}

/**
 * Подсвечивать неподобранную строку имеет смысл, только когда она —
 * исключение среди подобранных. Когда без цены вся заявка (этап «получена»),
 * сплошная янтарная таблица читается как страница с ошибкой, а сам сигнал
 * «обрати внимание» обесценивается.
 */
function shouldHighlight(items: ViewItem[]): boolean {
  return items.some((i) => i.supplier !== null);
}

function DesktopTable({ items }: { items: ViewItem[] }) {
  const highlight = shouldHighlight(items);
  return (
    <div className="hidden xl:block">
      {/*
        table-fixed обязателен. При автоматической раскладке браузер раздаёт
        ширину по содержимому, и колонка с длинными названиями схлопывается
        до ~150px, а строки вырастают до 200px высоты. С фиксированной
        раскладкой числовые колонки получают ровно столько, сколько указано,
        а весь остаток уходит под названия.
      */}
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">
          Позиции заявки: что просил покупатель, что подобрал поставщик, цены и
          сроки отгрузки
        </caption>
        <thead>
          <tr className="border-b border-ink-200 text-[12px] uppercase tracking-[0.05em] text-ink-500">
            <th scope="col" className="w-[44px] py-3 pl-5 pr-2 font-semibold">
              №
            </th>
            <th scope="col" className="py-3 pr-4 font-semibold">
              Позиция и подобранный товар
            </th>
            <th
              scope="col"
              className="w-[92px] py-3 pr-4 text-right font-semibold"
            >
              Кол-во
            </th>
            <th
              scope="col"
              className="w-[104px] py-3 pr-4 text-right font-semibold"
            >
              Цена, ₽
            </th>
            <th
              scope="col"
              className="w-[132px] py-3 pr-4 text-right font-semibold"
            >
              Сумма, ₽
            </th>
            <th scope="col" className="w-[152px] py-3 pr-5 font-semibold">
              Отгрузка
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const pending = item.supplier === null;
            return (
              <tr
                key={item.id}
                className={`border-b border-ink-100 align-top last:border-b-0 ${
                  pending && highlight ? "bg-warn-50/70" : ""
                }`}
              >
                <td
                  className={`nums py-4 pl-5 pr-2 text-[13px] ${
                    pending && highlight
                      ? "border-l-[3px] border-l-warn-600 text-warn-700"
                      : "text-ink-400"
                  }`}
                >
                  {item.id}
                </td>
                <td className="py-4 pr-4">
                  <ItemNames item={item} />
                </td>
                <td className="nums py-4 pr-4 text-right text-[14px] text-ink-700 whitespace-nowrap">
                  {item.quantity}&nbsp;{item.unit}
                </td>
                <td className="nums py-4 pr-4 text-right text-[14px] text-ink-700">
                  {item.supplier ? (
                    formatKopecks(item.supplier.unitPriceKopecks)
                  ) : (
                    <span className="text-warn-600" aria-label="цена не определена">
                      —
                    </span>
                  )}
                </td>
                <td className="py-4 pr-4 text-right">
                  {item.supplier ? (
                    <span className="nums text-[14px] font-semibold text-ink-900">
                      {formatKopecks(item.supplier.lineTotalKopecks)}
                    </span>
                  ) : (
                    <span className="flex flex-col items-end gap-0.5">
                      <span
                        className="nums text-[14px] font-semibold text-warn-600"
                        aria-label="сумма не определена"
                      >
                        —
                      </span>
                      <PendingNote />
                    </span>
                  )}
                </td>
                <td className="py-4 pr-5 text-[13px] leading-snug text-ink-500">
                  {item.supplier?.shippingEta ?? (
                    <span className="text-warn-700">Срок уточняем</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MobileCards({ items }: { items: ViewItem[] }) {
  const highlight = shouldHighlight(items);

  return (
    <ul className="flex flex-col xl:hidden">
      {items.map((item) => {
        const pending = item.supplier === null;
        return (
          <li
            key={item.id}
            className={`border-t border-ink-100 px-5 py-4 first:border-t-0 ${
              pending && highlight
                ? "border-l-[3px] border-l-warn-600 bg-warn-50/70"
                : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <ItemNames item={item} />
              <span className="nums shrink-0 text-[12px] text-ink-400">
                №{item.id}
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-3 rounded-[8px] bg-ink-50 px-3 py-2.5">
              <div>
                <dt className="text-[11.5px] text-ink-500">Кол-во</dt>
                <dd className="nums mt-0.5 text-[13.5px] text-ink-900">
                  {item.quantity}&nbsp;{item.unit}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-ink-500">Цена, ₽</dt>
                <dd className="nums mt-0.5 text-[13.5px] text-ink-900">
                  {item.supplier
                    ? formatKopecks(item.supplier.unitPriceKopecks)
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-ink-500">Сумма, ₽</dt>
                <dd
                  className={`nums mt-0.5 text-[13.5px] font-semibold ${
                    pending ? "text-warn-600" : "text-ink-900"
                  }`}
                >
                  {item.supplier
                    ? formatKopecks(item.supplier.lineTotalKopecks)
                    : "—"}
                </dd>
              </div>
            </dl>

            <p className="pretty mt-2.5 text-[12.5px] leading-snug text-ink-500">
              {item.supplier?.shippingEta ? (
                <>Отгрузка: {item.supplier.shippingEta}</>
              ) : (
                <span className="text-warn-700">
                  Цена и срок появятся после подбора
                </span>
              )}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function ItemsSection({
  items,
  pending,
}: {
  items: ViewItem[];
  pending: number;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
        <CardTitle>Товарные позиции</CardTitle>
        <p className="nums text-[13px] text-ink-500">
          {items.length}{" "}
          {plural(items.length, "позиция", "позиции", "позиций")}
          {/* «10 позиций · 10 без цены» — бессмысленная строка, поэтому
              счётчик показываем, только когда часть позиций уже с ценами. */}
          {pending > 0 && pending < items.length && (
            <span className="text-warn-700"> · {pending} без цены</span>
          )}
        </p>
      </div>

      <DesktopTable items={items} />
      <MobileCards items={items} />
    </Card>
  );
}
