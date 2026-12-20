import { NextResponse } from "next/server";
import { getRequestView, orderExists } from "@/lib/order";

/**
 * GET /api/requests/853933?state=offer
 *
 * Отдаёт то же представление заявки, которое рисует страница. Страница —
 * серверный компонент и ходит в доменный слой напрямую, без HTTP; этот
 * эндпоинт существует как внешний контракт: по нему же будет работать
 * мобильное приложение или интеграция, и по нему удобно проверять данные
 * без браузера:
 *
 *   curl https://<домен>/api/requests/853933?state=paid
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;

  if (!orderExists(number)) {
    return NextResponse.json(
      { error: "not_found", message: `Заявка ${number} не найдена` },
      { status: 404 },
    );
  }

  const state = new URL(request.url).searchParams.get("state");
  const view = getRequestView(state);

  return NextResponse.json(view, {
    headers: {
      // Прототип на учебных данных: состояние выбирается параметром,
      // поэтому кешируем по URL, но ненадолго.
      "Cache-Control": "public, max-age=0, s-maxage=60",
    },
  });
}
