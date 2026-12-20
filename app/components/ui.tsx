import type { ReactNode } from "react";

/**
 * Мелкие примитивы. Радиусы согласованы концентрически:
 * у карточки 14px при padding 20px, у вложенных элементов 8px —
 * одинаковый радиус у родителя и ребёнка выглядит криво.
 */

export function Card({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "aside";
}) {
  return (
    <Tag
      className={`rounded-[14px] border border-ink-200 bg-white card-shadow ${className}`}
    >
      {children}
    </Tag>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[13px] font-semibold uppercase tracking-[0.07em] text-ink-500">
      {children}
    </h2>
  );
}

type BadgeTone = "neutral" | "accent" | "attention" | "success";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-ink-100 text-ink-700 border-ink-200",
  accent: "bg-accent-50 text-accent-700 border-accent-100",
  attention: "bg-warn-50 text-warn-700 border-warn-200",
  success: "bg-ok-50 text-ok-700 border-ok-100",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-medium leading-none ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Точка-индикатор рядом с подписью статуса. */
export function Dot({ tone = "neutral" }: { tone?: BadgeTone }) {
  const colors: Record<BadgeTone, string> = {
    neutral: "bg-ink-400",
    accent: "bg-accent-500",
    attention: "bg-warn-600",
    success: "bg-ok-600",
  };
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-1.5 shrink-0 rounded-full ${colors[tone]}`}
    />
  );
}

/**
 * Строка «подпись — значение» для блоков реквизитов.
 * dl/dt/dd, а не div-ы: скринридер должен читать это как пары.
 */
export function Field({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 py-2">
      <dt className="text-[12.5px] text-ink-500">{label}</dt>
      <dd
        className={`text-[14px] leading-snug text-ink-900 ${mono ? "nums" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 8.5l3 3 6-6.5" />
    </svg>
  );
}

export function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 2.5v8m0 0L5 7.6M8 10.5l3-2.9" />
      <path d="M2.8 11.4v1.1a1 1 0 001 1h8.4a1 1 0 001-1v-1.1" />
    </svg>
  );
}

/** Стрелка «ваша позиция → наш подбор». Оптически смещена: у треугольных
 *  фигур геометрический центр не совпадает с визуальным. */
export function MatchArrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 2.2v7.2m0 0L3.4 6.9M6 9.4l2.6-2.5" />
    </svg>
  );
}

export function ClockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="8" r="5.6" />
      <path d="M8 5.1V8l2 1.5" />
    </svg>
  );
}
