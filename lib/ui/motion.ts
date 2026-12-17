/** 움직임 줄이기를 켠 사람인지. globals.css는 CSS 움직임만 끄므로, 코드로 만든 움직임은 여기서 직접 묻는다 */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 손을 뗀 뒤의 스프링. 값은 globals.css --spring 한 곳에만 둔다 */
export const springEasing = () => getComputedStyle(document.documentElement).getPropertyValue("--spring").trim() || "ease-out";

/** 끝을 넘겨 끌수록 덜 따라온다 (아이폰 화면 끝이 늘어나는 느낌). 아무리 끌어도 dimension을 넘지 않는다 */
export function rubberband(over: number, dimension: number, constant = 0.55): number {
  return (over * dimension * constant) / (dimension + constant * Math.abs(over));
}

/** 손을 뗀 자리에서, 손가락이 움직이던 빠르기(px/초) 그대로 제자리(0)로 돌아온다. 돌려준 함수를 부르면 그 자리에서 멈춘다 */
export function settle(from: number, velocity: number, onFrame: (x: number) => void, { damping = 0.8, response = 0.35 } = {}): () => void {
  const w = (2 * Math.PI) / response;
  let x = from;
  let v = velocity;
  let last = performance.now();
  let raf = requestAnimationFrame(function tick(now) {
    // 화면이 잠깐 멈췄다 이어져도 튀지 않게, 잘게 나눠 계산한다
    let dt = Math.min(0.064, Math.max(0, now - last) / 1000);
    last = now;
    for (; dt > 0; dt -= 0.004) {
      const h = Math.min(dt, 0.004);
      v += (-w * w * x - 2 * damping * w * v) * h;
      x += v * h;
    }
    if (Math.abs(x) < 0.1 && Math.abs(v) < 4) return onFrame(0);
    onFrame(x);
    raf = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(raf);
}

/** 누른 3초 버튼이 떠난 자리와, 그 순간 눌려 있던 모양 */
export type Flight = { rect: DOMRect; scale: string; translate: string };

/** 누른 순간 화면에 보이는 값 그대로를 잰다 (.brake-dial) */
export function takeOff(dial: HTMLElement): Flight {
  const core = getComputedStyle(dial.querySelector(".brake-core") ?? dial);
  return { rect: dial.getBoundingClientRect(), scale: core.scale, translate: core.translate };
}

/** 새 화면의 버튼을 누른 자리에서 출발시켜 제자리로 보낸다: 버튼이 사라졌다 새로 나타나지 않고 그대로 옮겨 간다 */
export function land(dial: HTMLElement, from: Flight) {
  if (calm()) return;
  const to = dial.getBoundingClientRect();
  const dx = from.rect.left + from.rect.width / 2 - (to.left + to.width / 2);
  const dy = from.rect.top + from.rect.height / 2 - (to.top + to.height / 2);
  const easing = springEasing();
  dial.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${from.rect.width / to.width})` }, { transform: "none" }], { duration: 620, easing });
  dial.querySelector(".brake-core")?.animate([{ scale: from.scale, translate: from.translate }, { scale: "none", translate: "none" }], { duration: 500, easing });
}
