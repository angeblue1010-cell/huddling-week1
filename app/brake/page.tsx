import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { Brake } from "./Brake";
import type { BrakeApp } from "./actions";

export const metadata: Metadata = { title: "잠깐" };

/**
 * S3 3초 멈춤 브레이크.
 * iOS 단축어 자동화가 인스타·유튜브를 열 때 이 화면을 먼저 띄운다 (docs/shortcuts.md).
 * 예: /brake?app=instagram&via=shortcut
 */
export default async function BrakePage({ searchParams }: PageProps<"/brake">) {
  await requireUserId();
  const goal = await getGoal();
  if (!goal) redirect("/goal");

  const params = await searchParams;
  const appParam = typeof params.app === "string" ? params.app : "other";
  const app: BrakeApp = appParam === "instagram" || appParam === "youtube" ? appParam : "other";

  return (
    <div className="page center">
      <Brake goal={goal} app={app} viaShortcut={params.via === "shortcut"} />
    </div>
  );
}
