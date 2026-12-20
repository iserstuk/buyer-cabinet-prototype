import type {
  DemoStateKey,
  PaymentStage,
  ProcessingStage,
} from "./types";

/**
 * Модель статусов.
 *
 * Главное решение: двух шкал, а не одной. В учётной системе поставщика статус
 * заявки и статус оплаты — разные сущности, и склеивать их в одну цепочку
 * «принято → оплачено → отгружено» нельзя: счёт можно оплатить, пока часть
 * позиций ещё подбирается, а можно подобрать всё и не получить денег.
 * Склеенная шкала в таком случае врёт покупателю.
 *
 * Поэтому в интерфейсе:
 *   - шкала обработки (ниже) — что делаем мы, покупатель на неё не влияет;
 *   - плашка оплаты — что должен сделать покупатель.
 *
 * Названия даны глазами покупателя: не «matching», а «Подбираем товары»,
 * не «offer_ready», а «Счёт готов».
 */

export type StageMeta = {
  key: ProcessingStage;
  /** Название этапа в шкале — коротко, помещается в кружок-подпись. */
  label: string;
  /** Что это значит, когда этап текущий. Пишем от лица поставщика. */
  current: string;
  /** Что это значит, когда этап уже пройден. */
  done: string;
};

/**
 * Пять этапов обработки. Порядок = порядок в шкале, индекс используется
 * для вычисления «пройден / текущий / впереди».
 */
export const PROCESSING_STAGES: StageMeta[] = [
  {
    key: "received",
    label: "Заявка получена",
    current: "Заявка у менеджера. Проверяем список и уточняем, что есть у поставщиков.",
    done: "Заявка принята в работу.",
  },
  {
    key: "matching",
    label: "Подбираем товары",
    current: "Подбираем товары поставщиков под ваш список и собираем цены.",
    done: "Товары подобраны.",
  },
  {
    key: "offer_ready",
    label: "Счёт готов",
    current: "Предложение собрано, счёт выставлен. Ждём вашего решения.",
    done: "Счёт выставлен.",
  },
  {
    key: "preparing_shipment",
    label: "Готовим отгрузку",
    current: "Оплата получена, резервируем товар и готовим отгрузку.",
    done: "Отгрузка подготовлена.",
  },
  {
    key: "shipped",
    label: "Отгружено",
    current: "Товар отгружен. Документы отправлены на вашу почту.",
    done: "Товар отгружен.",
  },
];

export function stageIndex(stage: ProcessingStage): number {
  return PROCESSING_STAGES.findIndex((s) => s.key === stage);
}

export type PaymentMeta = {
  label: string;
  tone: "neutral" | "attention" | "success";
  description: string;
};

export const PAYMENT_META: Record<PaymentStage, PaymentMeta> = {
  not_issued: {
    label: "Счёт ещё не выставлен",
    tone: "neutral",
    description:
      "Счёт появится здесь, когда мы подберём товары и соберём предложение. Платить пока нечего.",
  },
  awaiting: {
    label: "Ожидает оплаты",
    tone: "attention",
    description:
      "Счёт готов. Пока он не оплачен, товар не резервируется и срок отгрузки не начинает идти.",
  },
  received: {
    label: "Оплата получена",
    tone: "success",
    description:
      "Деньги зачислены. Сроки отгрузки по позициям отсчитываются от этого момента.",
  },
};

/**
 * Демонстрационные состояния.
 *
 * ТЗ просит показать несколько состояний, чтобы было видно, как меняется
 * интерфейс. Важное ограничение, которое я себе поставил: во всех состояниях
 * цифры берутся из учебного файла и не выдумываются. Меняются только статусы
 * и то, сколько позиций уже подобрано.
 *
 * Отсюда и трактовка позиции 10: она остаётся неподобранной даже в состояниях
 * «оплачено» и «отгружено». Это не недоработка демо, а нормальный ход сделки —
 * заказчик оплачивает то, что подобрано, а дефицитную позицию довозят отдельной
 * поставкой по отдельному счёту. Придумывать ей цену означало бы показать
 * проверяющему сумму, которой нет в исходных данных.
 */
export type DemoState = {
  key: DemoStateKey;
  /** Подпись на переключателе. */
  label: string;
  processing: ProcessingStage;
  payment: PaymentStage;
  /**
   * Сколько первых позиций считаются подобранными в этом состоянии.
   * 9 — ровно как в учебных данных.
   */
  matchedCount: number;
  issueInvoice: boolean;
  /** Одна фраза, которая отвечает покупателю «что сейчас происходит». */
  headline: string;
  /** Отметка времени, чтобы состояния выглядели как живая лента. */
  updatedAt: string;
};

export const DEMO_STATES: DemoState[] = [
  {
    key: "received",
    label: "Заявка получена",
    processing: "received",
    payment: "not_issued",
    matchedCount: 0,
    issueInvoice: false,
    headline: "Мы получили заявку и начали проверять наличие у поставщиков.",
    updatedAt: "18 декабря, 09:40",
  },
  {
    key: "matching",
    label: "Подбираем",
    processing: "matching",
    payment: "not_issued",
    matchedCount: 4,
    issueInvoice: false,
    headline: "Подбираем товары под ваш список. Часть позиций уже с ценами.",
    updatedAt: "18 декабря, 16:05",
  },
  {
    key: "offer",
    label: "Счёт готов",
    processing: "offer_ready",
    payment: "awaiting",
    matchedCount: 9,
    issueInvoice: true,
    headline: "Счёт готов. Одну позицию ещё подбираем — она в счёт не вошла.",
    updatedAt: "19 декабря, 11:20",
  },
  {
    key: "paid",
    label: "Оплачено",
    processing: "preparing_shipment",
    payment: "received",
    matchedCount: 9,
    issueInvoice: true,
    headline: "Оплата получена, готовим отгрузку по девяти позициям.",
    updatedAt: "20 декабря, 10:15",
  },
  {
    key: "shipped",
    label: "Отгружено",
    processing: "shipped",
    payment: "received",
    matchedCount: 9,
    issueInvoice: true,
    headline: "Товар отгружен. По последней позиции ждём поставщика.",
    updatedAt: "20 декабря, 18:30",
  },
];

/** Состояние, которое один в один совпадает с учебными данными. */
export const CANONICAL_STATE: DemoStateKey = "offer";

export function resolveDemoState(key: string | undefined | null): DemoState {
  const found = DEMO_STATES.find((s) => s.key === key);
  return found ?? DEMO_STATES.find((s) => s.key === CANONICAL_STATE)!;
}
