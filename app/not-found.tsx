import Link from "next/link";
import { getOrderNumber } from "@/lib/order";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-6 py-16">
      <p className="text-[13px] font-semibold uppercase tracking-[0.07em] text-ink-500">
        Заявка не найдена
      </p>
      <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-ink-900">
        Такой заявки нет
      </h1>
      <p className="pretty mt-3 text-[15px] leading-relaxed text-ink-700">
        Проверьте номер в письме от менеджера. В этом прототипе заведена одна
        учебная заявка.
      </p>
      <Link
        href={`/requests/${getOrderNumber()}`}
        className="tactile mt-6 inline-flex min-h-11 w-fit items-center rounded-[8px] bg-accent-600 px-5 text-[14px] font-semibold text-white hover:bg-accent-700"
      >
        Открыть заявку №{getOrderNumber()}
      </Link>
    </main>
  );
}
