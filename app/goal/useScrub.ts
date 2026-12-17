"use client";

import { useEffect, useRef } from "react";
import { calm, rubberband, settle } from "@/lib/ui/motion";

const STEP_PX = 26; // 이만큼 밀면 한 칸
const START_PX = 8; // 이만큼 옆으로 움직여야 밀기로 본다 (그 전에는 누르기)
const LEAN_PX = 18; // 숫자가 손가락을 따라 나가는 한계
const FRICTION = 0.99; // 1밀리초마다 남는 빠르기: 튕기면 조금 더 굴러가다 멈춘다
const MAX_SPEED = 900; // px/초. 세게 튕겨도 몇 칸 안에서 멈춘다

type Sample = { x: number; t: number };

/**
 * 숫자를 옆으로 밀어 바꾼다. 숫자는 손가락을 따라오고(갈수록 덜), 튕기면 조금 더 굴러가고, 놓으면 제자리로 돌아온다.
 * begin: 밀기 시작할 때 한 번 부른다. 그때 값을 기억해, '처음에서 몇 칸'을 받아 값을 바꾸는 함수를 돌려준다
 */
export function useScrub(begin: () => (steps: number) => void) {
  const s = useRef<{ id?: number; x: number; y: number; dragging: boolean; dragged: boolean; trail: Sample[]; steps: number; apply?: (n: number) => void; stop?: () => void }>({
    x: 0,
    y: 0,
    dragging: false,
    dragged: false,
    trail: [],
    steps: 0,
  });

  useEffect(() => () => s.current.stop?.(), []);

  function show(el: HTMLElement, dx: number) {
    if (!calm()) el.style.setProperty("--scrub", `${rubberband(dx, LEAN_PX).toFixed(1)}px`);
  }

  function count(dx: number) {
    const steps = Math.round(dx / STEP_PX);
    if (steps === s.current.steps) return;
    s.current.steps = steps;
    s.current.apply?.(steps);
  }

  /** 놓은 뒤: 튕긴 만큼 더 굴러가고, 숫자는 제자리로 */
  function release(el: HTMLElement, dx: number, speed: number) {
    let at = dx;
    let v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
    let last = performance.now();
    let raf = requestAnimationFrame(function roll(now) {
      const dt = Math.max(0, Math.min(64, now - last));
      last = now;
      at += (v * dt) / 1000;
      v *= FRICTION ** dt;
      count(at);
      if (Math.abs(v) > 30) raf = requestAnimationFrame(roll);
    });
    const back = calm() ? undefined : settle(rubberband(dx, LEAN_PX), v * 0.2, (x) => el.style.setProperty("--scrub", `${x.toFixed(1)}px`));
    s.current.stop = () => {
      cancelAnimationFrame(raf);
      back?.();
    };
  }

  function end(e: React.PointerEvent<HTMLElement>) {
    const c = s.current;
    if (c.id !== e.pointerId) return;
    c.id = undefined;
    delete e.currentTarget.dataset.held;
    if (!c.dragging) return;
    c.dragging = false;
    // 떼기 직전 0.1초의 빠르기. 멈췄다 뗐으면 굴러가지 않는다
    const recent = c.trail.filter((p) => e.timeStamp - p.t < 100);
    const first = recent[0];
    const speed = first && e.timeStamp > first.t ? ((e.clientX - first.x) / (e.timeStamp - first.t)) * 1000 : 0;
    release(e.currentTarget, e.clientX - c.x, e.type === "pointercancel" ? 0 : speed);
  }

  return {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      s.current.stop?.(); // 굴러가던 숫자는 손을 대는 순간 멈춘다
      e.currentTarget.dataset.held = "";
      Object.assign(s.current, { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, dragged: false, trail: [], steps: 0 });
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const c = s.current;
      if (c.id !== e.pointerId) return;
      if (!c.dragging) {
        const dx = e.clientX - c.x;
        if (Math.abs(dx) < START_PX || Math.abs(dx) < Math.abs(e.clientY - c.y)) return;
        c.dragging = c.dragged = true;
        c.x += Math.sign(dx) * START_PX; // 시작할 때 숫자가 툭 튀지 않게
        c.apply = begin();
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      const dx = e.clientX - c.x;
      c.trail.push({ x: e.clientX, t: e.timeStamp });
      if (c.trail.length > 12) c.trail.shift();
      show(e.currentTarget, dx);
      count(dx);
    },
    onPointerUp: end,
    onPointerCancel: end,
    // 밀기 전에 밖으로 나간 마우스: 잡고 있던 것을 놓는다 (밀기 시작하면 붙잡아 두므로 여기 오지 않는다)
    onPointerLeave(e: React.PointerEvent<HTMLElement>) {
      if (s.current.id === e.pointerId && !s.current.dragging) end(e);
    },
    // 밀고 난 뒤에 오는 클릭으로 시간 고르기 창이 열리지 않게
    onClickCapture(e: React.MouseEvent) {
      if (!s.current.dragged) return;
      s.current.dragged = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
