import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { Landing } from "./Landing";

/** 처음 온 사람은 랜딩, 이미 목표를 정한 사람은 바로 카운트다운으로 */
export default async function Home() {
  if (await getUserId()) redirect("/countdown");
  return <Landing />;
}
