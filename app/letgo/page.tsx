import { requireUserId } from "@/lib/auth";
import { LetGoForm } from "./LetGoForm";

export default async function LetGoPage() {
  await requireUserId();

  return (
    <div className="page">
      <h1>무슨 생각이 계속 떠올라요?</h1>
      <LetGoForm />
    </div>
  );
}
