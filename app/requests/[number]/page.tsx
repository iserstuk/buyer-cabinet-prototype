import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoSwitcher } from "@/app/components/DemoSwitcher";
import { Hero } from "@/app/components/Hero";
import { ItemsSection } from "@/app/components/ItemsSection";
import { Sidebar } from "@/app/components/Sidebar";
import { StatusTrack } from "@/app/components/StatusTrack";
import { assertDataIntegrity, getRequestView, orderExists } from "@/lib/order";

type PageProps = {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ state?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { number } = await params;
  return { title: `Заявка №${number} · Кабинет покупателя` };
}

/**
 * Страница заявки — серверный компонент. Данные берутся из доменного слоя
 * напрямую, без обращения к собственному HTTP-API: лишний сетевой хоп внутри
 * того же процесса ничего не даёт. REST-эндпоинт с теми же данными живёт
 * рядом, в app/api, как внешний контракт.
 */
export default async function RequestPage({ params, searchParams }: PageProps) {
  const { number } = await params;

  if (!orderExists(number)) {
    notFound();
  }

  // Падаем на сборке, а не у проверяющего, если учебные данные разъехались.
  assertDataIntegrity();

  const { state } = await searchParams;
  const view = getRequestView(state);

  return (
    <>
      <DemoSwitcher current={view.demoState} />

      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-[8px] bg-ink-900 text-[13px] font-bold text-white"
            >
              КП
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-ink-900">
              Кабинет покупателя
            </span>
          </div>

          <p className="hidden text-[13px] text-ink-500 sm:block">
            {view.payer.name}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/*
          key на состоянии: при переключении демо-состояния React пересоздаёт
          поддерево, и анимация появления проигрывается заново. Без key
          переход между состояниями выглядит как мгновенная подмена цифр.
        */}
        <div key={view.demoState} className="rise flex flex-col gap-4">
          <Hero view={view} />

          {/*
            Две колонки включаются на xl, а не на lg. На 1024px таблице
            позиций остаётся около 640px, названия товаров там рубятся
            на четыре строки — одна колонка с карточками читается лучше.
          */}
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="xl:col-start-1 xl:row-start-1">
              <StatusTrack current={view.processing} />
            </div>

            <div className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
              <Sidebar view={view} />
            </div>

            <div className="xl:col-start-1 xl:row-start-2">
              <ItemsSection
                items={view.items}
                pending={view.counts.pending}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <p className="pretty text-[12.5px] leading-relaxed text-ink-400">
          Прототип кабинета покупателя на учебных данных. Все реквизиты,
          организации и документы вымышленные, счёт оплате не подлежит.
          Данные заявки:{" "}
          <a
            href={`/api/requests/${view.number}?state=${view.demoState}`}
            className="underline underline-offset-2 hover:text-ink-500"
          >
            JSON-API
          </a>
          .
        </p>
      </footer>
    </>
  );
}
