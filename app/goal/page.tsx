import type { Metadata } from "next";
import { getUserId } from "@/lib/auth";
import { getGoal } from "@/lib/goal";
import { GoalScreen } from "./GoalScreen";

export const metadata: Metadata = { title: "목표 정하기" };

export default async function GoalPage() {
  const goal = (await getUserId()) ? await getGoal() : null;
  return <GoalScreen goal={goal} />;
}
