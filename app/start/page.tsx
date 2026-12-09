import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { StartForm } from "./StartForm";

export default async function StartPage() {
  // 이미 들어온 사람은 시작 화면을 건너뛴다
  if (await getUserId()) redirect("/letgo");

  return (
    <div className="page center">
      <h1>
        곱씹는 생각이 떠올랐다면
        <br />
        여기에 내려놓고 눈을 감아요.
      </h1>
      <p className="muted">가입 없이 바로 시작해요. 적은 내용은 나만 볼 수 있어요.</p>
      <StartForm />
    </div>
  );
}
