import { CountdownSkeleton } from "./CountdownSkeleton";

/** 카운트다운을 불러오는 동안: 위 줄과 숫자·카드 자리만 (글자 없이) */
export default function CountdownLoading() {
  return (
    <div className="page docked" aria-busy="true" aria-label="불러오는 중">
      <div className="topbar">
        <span className="sk" style={{ width: 72, height: 18, marginLeft: 8 }} />
        <span className="sk" style={{ width: 48, height: 14, marginRight: 8 }} />
      </div>
      <CountdownSkeleton />
    </div>
  );
}
