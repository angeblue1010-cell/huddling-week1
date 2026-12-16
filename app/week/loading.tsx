/** 주간 기록을 불러오는 동안: 실제 화면과 같은 자리에 옅은 덩어리만 둔다 (글자 없이) */
export default function WeekLoading() {
  return (
    <div className="page" aria-busy="true" aria-label="기록 불러오는 중">
      <div className="intro">
        <span className="sk" style={{ width: 120, height: 14 }} />
        <span className="sk" style={{ width: 132, height: 30, marginTop: 6 }} />
        <span className="sk" style={{ width: 188, height: 30 }} />
      </div>
      <span className="sk" style={{ height: 228, borderRadius: "var(--radius-card)" }} />
      <div className="stack">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="sk" style={{ height: 44 }} />
        ))}
      </div>
    </div>
  );
}
