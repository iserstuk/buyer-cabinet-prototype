import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { orderExists } from "@/lib/order";

export const runtime = "nodejs";

/**
 * GET /api/requests/853933/invoice
 *
 * Отдаёт PDF-счёт. Файл намеренно лежит не в public/, а в lib/data/ и уходит
 * пользователю через обработчик: в настоящем кабинете счёт — документ с
 * правами доступа, а не публичная статика, и точка выдачи должна быть одна.
 * Здесь проверка сводится к существованию заявки, но место для проверки прав
 * уже есть — см. раздел «Если делать это всерьёз» в README.
 *
 * Content-Disposition: attachment — чтобы кнопка «Скачать» действительно
 * скачивала файл с понятным именем, а не открывала его во вкладке.
 */

const INVOICE_FILE = "invoice-DEMO-853933.pdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;

  if (!orderExists(number)) {
    return NextResponse.json(
      { error: "not_found", message: `Заявка ${number} не найдена` },
      { status: 404 },
    );
  }

  const filePath = path.join(process.cwd(), "lib", "data", INVOICE_FILE);

  try {
    const file = await readFile(filePath);
    const body = new Uint8Array(file);

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(body.byteLength),
        "Content-Disposition": `attachment; filename="schet-DEMO-${number}.pdf"; filename*=UTF-8''${encodeURIComponent(
          `Счёт DEMO-${number}.pdf`,
        )}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "invoice_unavailable", message: "Файл счёта недоступен" },
      { status: 500 },
    );
  }
}
