"use client";

import ErrorPage from "@/app/error";

/** 서버 컴포넌트에서 함수(retry)를 넘길 수 없어서, 미리보기용으로 클라이언트에서 감싼다 */
export function ErrorPreview() {
  return <ErrorPage error={null} retry={() => location.reload()} />;
}
