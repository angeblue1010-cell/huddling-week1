import { useEffect, useRef, useState } from "react";

/**
 * 랜딩 목업의 움직임: steps(단계마다 머무는 시간, ms)를 처음부터 차례로 되풀이한다.
 * - 화면에 보일 때만 돈다. 화면 밖으로 나가면 멈추고, 다시 보이면 처음부터
 * - 움직임 줄이기 설정이면 still 단계 한 장으로 멈춘다. 서버가 그린 첫 화면도 still 단계
 * steps는 모듈 맨 위의 상수로 넘긴다 (렌더마다 새 배열이면 처음부터 다시 돈다)
 */
export function useDemoLoop(steps: readonly number[], still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(still);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;

    const play = (i: number) => {
      setStep(i);
      timer = setTimeout(() => play((i + 1) % steps.length), steps[i]);
    };
    const sync = () => {
      clearTimeout(timer);
      if (visible && !reduce.matches) play(0);
      else setStep(still);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === visible) return;
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    reduce.addEventListener("change", sync);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      reduce.removeEventListener("change", sync);
    };
  }, [steps, still]);

  return { ref, step };
}
