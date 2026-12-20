import { redirect } from "next/navigation";
import { getOrderNumber } from "@/lib/order";

/**
 * В настоящем кабинете на корне был бы список заявок покупателя.
 * В прототипе заявка одна, поэтому корень просто ведёт на неё —
 * чтобы демо-ссылка открывалась без лишнего клика.
 */
export default function Home() {
  redirect(`/requests/${getOrderNumber()}`);
}
