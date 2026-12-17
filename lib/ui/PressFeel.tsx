"use client";

import { useEffect } from "react";
import { rubberband } from "./motion";

const SHOW_MS = 90; // 아무리 짧게 톡 쳐도 이만큼은 눌린 모습을 보여 준다
const SCROLL_WAIT_MS = 60; // 넘기는 화면에서는 이만큼 기다렸다 누른다: 화면을 넘기려고 댄 손가락에 버튼이 번쩍이지 않게
const SLOP = 12; // 손가락이 버튼 밖으로 이만큼 나가도 아직 누르고 있는 것으로 본다
const TAP_MOVE = 10; // 이보다 많이 움직이면 브라우저가 '누르기'로 치지 않을 수 있다
const CLICK_WAIT_MS = 60;
const LEAN = 16; // 3초 버튼이 손가락 쪽으로 쏠리는 한계

type Press = { el: HTMLElement; id: number; touch: boolean; rect: DOMRect; x: number; y: number; at: number; inside: boolean; moved: boolean; wait?: number };

/**
 * 앱의 모든 버튼·링크가 같이 쓰는 누르는 느낌 (모양은 globals.css '누르는 느낌').
 * 손이 닿는 순간 눌리고, 떼면 스프링으로 돌아온다. 손가락이 밖으로 나가면 풀리고, 떼지 않고 돌아오면 다시 눌린다. 실행은 뗄 때.
 * CSS :active를 쓰지 않는 까닭: 아이폰 사파리는 늦게 켜고, 짧게 톡 치면 아예 안 보이기도 한다
 */
export function PressFeel() {
  useEffect(() => {
    let now: Press | null = null;
    let fired: HTMLElement | null = null; // 우리가 대신 누른 버튼: 뒤늦게 온 진짜 클릭이 두 번 세지 않게

    const on = (p: Press) => p.el.setAttribute("data-pressed", p.el.getAttribute("aria-disabled") === "true" ? "soft" : "");
    const off = (el: HTMLElement) => {
      el.removeAttribute("data-pressed");
      el.style.removeProperty("--lean-x");
      el.style.removeProperty("--lean-y");
    };

    function end(p: Press) {
      now = null;
      window.clearTimeout(p.wait);
      window.setTimeout(() => {
        if (now?.el !== p.el) off(p.el);
      }, Math.max(0, p.at + SHOW_MS - performance.now()));
    }

    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || !(e.target instanceof Element)) return;
      if (now) end(now);
      fired = null;
      const el = e.target.closest<HTMLElement>("a[href], button:not(:disabled)");
      if (!el) return;
      const touch = e.pointerType !== "mouse";
      const p: Press = { el, id: e.pointerId, touch, rect: el.getBoundingClientRect(), x: e.clientX, y: e.clientY, at: performance.now(), inside: true, moved: false };
      now = p;
      if (touch && scrolls(el)) {
        p.at += SCROLL_WAIT_MS;
        p.wait = window.setTimeout(() => on(p), SCROLL_WAIT_MS);
      } else on(p);
    }

    function move(e: PointerEvent) {
      const p = now;
      if (!p || e.pointerId !== p.id) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (Math.hypot(dx, dy) > TAP_MOVE) p.moved = true;
      const slop = p.touch ? SLOP : 0;
      const inside = e.clientX >= p.rect.left - slop && e.clientX <= p.rect.right + slop && e.clientY >= p.rect.top - slop && e.clientY <= p.rect.bottom + slop;
      if (inside !== p.inside) {
        p.inside = inside;
        window.clearTimeout(p.wait);
        if (inside) on(p);
        else off(p.el);
      }
      if (inside && p.el.classList.contains("brake-button")) {
        p.el.style.setProperty("--lean-x", `${rubberband(dx, LEAN).toFixed(1)}px`);
        p.el.style.setProperty("--lean-y", `${rubberband(dy, LEAN).toFixed(1)}px`);
      }
    }

    function up(e: PointerEvent) {
      const p = now;
      if (!p || e.pointerId !== p.id) return;
      // 넘기는 화면에서 짧게 톡 친 것: 아직 안 눌렸으면 지금 눌린 모습을 보여 준다
      if (p.inside && !p.el.hasAttribute("data-pressed")) {
        p.at = performance.now();
        on(p);
      }
      end(p);
      if (!p.touch || !p.inside || !p.moved) return;
      // 나갔다 돌아온 손가락은 브라우저가 클릭을 안 보낼 수 있다. 눌린 채로 뗐으면 눌린 것이니 대신 누른다
      const clicked = () => window.clearTimeout(id);
      const id = window.setTimeout(() => {
        p.el.removeEventListener("click", clicked, true);
        p.el.click();
        fired = p.el;
      }, CLICK_WAIT_MS);
      p.el.addEventListener("click", clicked, { capture: true, once: true });
    }

    // 화면을 넘기기 시작했거나 다른 앱으로 나갔을 때: 누르지 않은 것으로
    function cancel() {
      const p = now;
      if (!p) return;
      now = null;
      window.clearTimeout(p.wait);
      off(p.el);
    }

    function click(e: MouseEvent) {
      if (!fired || !e.isTrusted || !(e.target instanceof Node) || !fired.contains(e.target)) return;
      fired = null;
      e.preventDefault();
      e.stopPropagation();
    }

    const opts = { capture: true, passive: true } as const;
    document.addEventListener("pointerdown", down, opts);
    document.addEventListener("pointermove", move, opts);
    document.addEventListener("pointerup", up, opts);
    document.addEventListener("pointercancel", cancel, opts);
    document.addEventListener("click", click, true);
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", down, opts);
      document.removeEventListener("pointermove", move, opts);
      document.removeEventListener("pointerup", up, opts);
      document.removeEventListener("pointercancel", cancel, opts);
      document.removeEventListener("click", click, true);
      window.removeEventListener("blur", cancel);
    };
  }, []);

  return null;
}

/** 손가락으로 넘길 수 있는 화면 위의 버튼인지. 넘기기를 막아 둔 버튼(+/-, 3초 버튼)은 기다리지 않는다 */
function scrolls(el: HTMLElement): boolean {
  if (getComputedStyle(el).touchAction === "none") return false;
  const frame = el.closest(".screen");
  return document.documentElement.scrollHeight > window.innerHeight + 1 || (!!frame && frame.scrollHeight > frame.clientHeight + 1);
}
