import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Tailwind v4 подключается к Turbopack загрузчиком — это способ,
   * который ставит create-next-app на Next 16. Без этого правила CSS
   * доходит до браузера необработанным: @theme и утилиты не раскрываются,
   * страница рендерится голым HTML.
   */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  /**
   * PDF-счёт читается обработчиком из lib/data через fs. Трассировщик Next
   * видит только импорты, а строковый путь — нет, поэтому файл нужно положить
   * в бандл функции явно. Без этой строки счёт скачивается локально, но на
   * Vercel обработчик отвечает 500 — грабля, на которой легко потерять час.
   */
  outputFileTracingIncludes: {
    "/api/requests/[number]/invoice": ["./lib/data/*.pdf"],
  },
};

export default nextConfig;
