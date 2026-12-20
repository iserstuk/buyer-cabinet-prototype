import Link from "next/link";
import { CANONICAL_STATE, DEMO_STATES } from "@/lib/statuses";
import type { DemoStateKey } from "@/lib/types";

/**
 * Переключатель состояний для проверяющего.
 *
 * Сделан ссылками, а не кнопками с JS: состояние живёт в адресе
 * (?state=paid), значит его можно переслать, открыть с телефона и сохранить
 * в закладку, а страница остаётся серверной и работает с выключенным
 * JavaScript.
 *
 * Полоса намеренно отделена от кабинета тёмным фоном и подписью «демо» —
 * покупатель такого переключателя не видит, это служебный слой.
 */
export function DemoSwitcher({ current }: { current: DemoStateKey }) {
  return (
    <div className="bg-ink-900 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4">
        <p className="shrink-0 text-[12.5px] leading-snug text-ink-400">
          <span className="font-semibold text-white">Демо-режим.</span>{" "}
          Состояние заявки — для проверки интерфейса
        </p>

        <nav
          aria-label="Состояние заявки"
          className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-0.5"
        >
          <ul className="flex w-max gap-1 rounded-[10px] bg-white/10 p-1">
            {DEMO_STATES.map((state) => {
              const active = state.key === current;
              return (
                <li key={state.key}>
                  <Link
                    href={`?state=${state.key}`}
                    scroll={false}
                    aria-current={active ? "true" : undefined}
                    className={`tactile flex min-h-9 items-center gap-1.5 rounded-[6px] px-3 text-[13px] font-medium whitespace-nowrap ${
                      active
                        ? "bg-white text-ink-900"
                        : "text-ink-200 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {state.label}
                    {state.key === CANONICAL_STATE && (
                      <span
                        title="Это состояние один в один совпадает с учебными данными"
                        className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${
                          active
                            ? "bg-accent-100 text-accent-700"
                            : "bg-white/15 text-ink-200"
                        }`}
                      >
                        данные
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
