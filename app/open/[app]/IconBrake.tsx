"use client";

import { useEffect, useState } from "react";
import { Brake } from "@/app/brake/Brake";
import type { IconApp } from "@/lib/homeIcon";
import type { Goal } from "@/lib/sleep";

/**
 * 홈 화면 아이콘의 창은 닫히지 않고 뒤에 남는다. 다시 누르면 아까 보던 화면(다 찬 고리, 꺼진 화면)이 그대로 나오므로,
 * 돌아올 때마다 3초를 처음부터 다시 센다.
 */
export function IconBrake({ goal, app }: { goal: Goal; app: IconApp }) {
  const [round, setRound] = useState(0);

  useEffect(() => {
    let left = false;
    const onChange = () => {
      if (document.visibilityState === "hidden") {
        left = true;
      } else if (left) {
        left = false;
        setRound((n) => n + 1);
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return <Brake key={round} goal={goal} app={app} via={null} icon />;
}
