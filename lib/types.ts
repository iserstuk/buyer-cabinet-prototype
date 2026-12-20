/**
 * Типы предметной области кабинета покупателя.
 *
 * Деньги везде хранятся в копейках (целые числа). Рубли с плавающей точкой
 * в торговом учёте использовать нельзя: 0.1 + 0.2 !== 0.3, и на сотне позиций
 * итог разъезжается с бухгалтерией. Форматирование в рубли — только на выводе,
 * см. lib/format.ts.
 */

/** Позиция так, как она лежит в учебном файле lib/data/order.json. */
export type RawItem = {
  id: number;
  /** Как позицию назвал покупатель в своей заявке. */
  clientName: string;
  /** Как называется подобранный товар поставщика. null — ещё не подобран. */
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: "matched" | "pending";
};

export type Payer = {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
};

export type RawOrder = {
  number: string;
  paymentStatus: string;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: Payer;
  invoice: {
    number: string;
    filename: string;
    url: string;
    isTraining: boolean;
    note: string;
  };
  items: RawItem[];
  processingNote: string;
};

/**
 * Этапы обработки заявки — то, что делает поставщик.
 * Оплата сюда НЕ входит: это отдельная дорожка, см. PaymentStage.
 */
export type ProcessingStage =
  | "received"
  | "matching"
  | "offer_ready"
  | "preparing_shipment"
  | "shipped";

/**
 * Оплата — то, что делает покупатель. Отдельная шкала, потому что она
 * движется независимо: счёт можно оплатить, пока часть позиций ещё подбирается,
 * а можно не оплачивать, когда подобрано всё.
 */
export type PaymentStage = "not_issued" | "awaiting" | "received";

/** Позиция, подготовленная к показу: без null-ов в обязательных полях. */
export type ViewItem = {
  id: number;
  clientName: string;
  quantity: number;
  unit: string;
  /** Подобранный товар. null — позиция ещё в работе. */
  supplier: {
    name: string;
    sku: string;
    unitPriceKopecks: number;
    lineTotalKopecks: number;
    shippingEta: string | null;
  } | null;
};

/** Что покупателю нужно сделать прямо сейчас. null — ничего, ждём нас. */
export type BuyerAction = {
  title: string;
  description: string;
  /** Ключ действия, чтобы интерфейс знал, какую кнопку подсветить. */
  kind: "pay" | "wait";
};

export type RequestView = {
  number: string;
  demoState: DemoStateKey;
  processing: ProcessingStage;
  payment: PaymentStage;
  payer: Payer;
  items: ViewItem[];
  counts: {
    total: number;
    matched: number;
    pending: number;
  };
  totals: {
    /** Сумма по подобранным позициям, копейки. */
    matchedKopecks: number;
    /** true — в заявке есть неподобранные позиции, итог ещё вырастет. */
    isPreliminary: boolean;
  };
  /**
   * Счёт. null — ещё не выставлен. Именно null, а не объект с флагом:
   * пока счёта нет, у него нет ни номера, ни ссылки, и JSON не должен
   * предлагать скачать документ, которого не существует.
   */
  invoice: {
    number: string;
    downloadUrl: string;
  } | null;
  action: BuyerAction | null;
  /** Пояснение к текущему состоянию, одной фразой, языком покупателя. */
  headline: string;
  updatedAt: string;
};

export type DemoStateKey =
  | "received"
  | "matching"
  | "offer"
  | "paid"
  | "shipped";
