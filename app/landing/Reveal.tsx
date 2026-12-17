"use client";

import { useEffect, useRef } from "react";

/**
 * 스크롤로 화면에 들어올 때 한 번, 아래에서 떠오른다 (.reveal → .reveal.in, globals.css).
 * 처음부터 보이는 것, 움직임 줄이기 설정, 스크립트가 꺼진 경우에는 아무것도 붙이지 않아서 그냥 보인다.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
}: {
  as?: "div" | "section";
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    el.classList.add("reveal");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove("reveal", "in");
    };
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
