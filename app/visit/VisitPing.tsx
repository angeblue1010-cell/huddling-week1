"use client";

import { useEffect } from "react";

const SEEN = "jarat-visit";

/**
 * 들어온 채널을 한 번 알린다. 화면에는 아무것도 그리지 않고, 실패해도 조용히 넘어간다 (docs/decisions.md D22)
 * 같은 탭에서 새로 고치거나 다른 화면으로 옮겨 다닌 것은 다시 세지 않는다. 다른 채널 링크로 들어오면 새로 센다.
 */
export function VisitPing({ page }: { page: "/" | "/try" }) {
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const [source, medium, campaign] = ["utm_source", "utm_medium", "utm_campaign"].map((name) => query.get(name));
    const visit = JSON.stringify([source, medium, campaign]);
    try {
      const seen = sessionStorage.getItem(SEEN);
      if (seen !== null && (!source || seen === visit)) return;
      sessionStorage.setItem(SEEN, visit);
    } catch {
      // 저장 공간을 막아 둔 브라우저: 세는 쪽을 택한다
    }
    fetch("/visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ page, source, medium, campaign }),
      keepalive: true, // 바로 다른 화면으로 넘어가도 끝까지 보낸다
    }).catch(() => {});
  }, [page]);

  return null;
}
