import raw from "./data/order.json";
import { PAYMENT_META, resolveDemoState } from "./statuses";
import type {
  BuyerAction,
  RawItem,
  RawOrder,
  RequestView,
  ViewItem,
} from "./types";

/**
 * Единственный источник данных в прототипе — учебный order.json.
 * Он же используется и страницей (серверный компонент), и REST-эндпоинтами:
 * транспорта два, доменный слой один.
 */
const order = raw as RawOrder;

export function getOrderNumber(): string {
  return order.number;
}

/** Есть ли вообще такая заявка. Нужно, чтобы отдать честную 404. */
export function orderExists(number: string): boolean {
  return number === order.number;
}

function toViewItem(item: RawItem, matched: boolean): ViewItem {
  // Позиция показывается подобранной только если она подобрана в исходных
  // данных И входит в число подобранных для текущего состояния.
  const isMatched =
    matched &&
    item.status === "matched" &&
    item.supplierName !== null &&
    item.unitPriceKopecks !== null &&
    item.lineTotalKopecks !== null;

  if (!isMatched) {
    return {
      id: item.id,
      clientName: item.clientName,
      quantity: item.quantity,
      unit: item.unit,
      supplier: null,
    };
  }

  return {
    id: item.id,
    clientName: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    supplier: {
      name: item.supplierName!,
      sku: item.supplierSku ?? "—",
      unitPriceKopecks: item.unitPriceKopecks!,
      lineTotalKopecks: item.lineTotalKopecks!,
      shippingEta: item.shippingEta,
    },
  };
}

function buildAction(
  paymentStage: RequestView["payment"],
  processing: RequestView["processing"],
  pending: number,
): BuyerAction | null {
  if (paymentStage === "awaiting") {
    return {
      kind: "pay",
      title: "Проверьте счёт и оплатите",
      description:
        "Сверьте подобранные товары с вашей заявкой и оплатите счёт. " +
        "Сроки отгрузки начинают идти с момента поступления оплаты.",
    };
  }

  if (paymentStage === "not_issued") {
    return {
      kind: "wait",
      title: "Ничего делать не нужно",
      description:
        pending > 0
          ? "Мы подбираем товары и выставим счёт, когда предложение будет собрано. Напишем на почту."
          : "Мы собираем предложение и выставим счёт. Напишем на почту.",
    };
  }

  if (processing === "shipped") {
    return null;
  }

  return {
    kind: "wait",
    title: "Ничего делать не нужно",
    description:
      "Оплата получена, дальше работаем мы. Как только товар уйдёт со склада, пришлём документы.",
  };
}

/**
 * Собирает всё, что нужно странице заявки, из учебных данных и выбранного
 * демо-состояния. Чистая функция: никаких запросов и побочных эффектов,
 * поэтому её одинаково спокойно вызывают и серверный компонент, и route handler.
 */
export function getRequestView(stateKey?: string | null): RequestView {
  const state = resolveDemoState(stateKey);

  const items = order.items.map((item) =>
    toViewItem(item, item.id <= state.matchedCount),
  );

  const matched = items.filter((i) => i.supplier !== null);
  const pending = items.length - matched.length;

  const matchedKopecks = matched.reduce(
    (sum, i) => sum + (i.supplier?.lineTotalKopecks ?? 0),
    0,
  );

  return {
    number: order.number,
    demoState: state.key,
    processing: state.processing,
    payment: state.payment,
    payer: order.payer,
    items,
    counts: {
      total: items.length,
      matched: matched.length,
      pending,
    },
    totals: {
      matchedKopecks,
      isPreliminary: pending > 0,
    },
    invoice: {
      number: order.invoice.number,
      downloadUrl: `/api/requests/${order.number}/invoice`,
      issued: state.issueInvoice,
    },
    action: buildAction(state.payment, state.processing, pending),
    headline: state.headline,
    updatedAt: state.updatedAt,
  };
}

/** Подпись к статусу оплаты — вынесена, чтобы не дублировать в двух местах. */
export function paymentMeta(view: RequestView) {
  return PAYMENT_META[view.payment];
}

/**
 * Проверка целостности учебных данных. Прототип показывает чужие деньги,
 * поэтому расхождение итога с файлом должно падать на сборке, а не всплывать
 * у проверяющего. Вызывается из страницы заявки.
 */
export function assertDataIntegrity(): void {
  const sum = order.items.reduce(
    (acc, i) => acc + (i.lineTotalKopecks ?? 0),
    0,
  );
  if (sum !== order.totalKopecks) {
    throw new Error(
      `Сумма по позициям (${sum}) не сходится с totalKopecks (${order.totalKopecks}) в order.json`,
    );
  }
  const matched = order.items.filter((i) => i.status === "matched").length;
  if (matched !== order.processedCount) {
    throw new Error(
      `Подобранных позиций ${matched}, а processedCount = ${order.processedCount}`,
    );
  }
}
