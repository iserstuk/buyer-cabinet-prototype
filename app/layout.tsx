import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

/**
 * Inter — потому что у шрифта полная кириллица и честные табличные цифры.
 * Geist, который ставится с create-next-app, на кириллице заметно слабее,
 * а в этом интерфейсе вся нагрузка как раз на русский текст и числа.
 */
const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Кабинет покупателя · Заявка №853933",
  description:
    "Прототип кабинета покупателя: статус обработки заявки, подобранные товары поставщика и счёт.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
