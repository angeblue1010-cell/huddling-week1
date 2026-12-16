/** 주간 기록을 불러오는 동안: 실제 화면과 같은 자리에 옅은 덩어리만 둔다 (글자 없이) */
export default function WeekLoading() {
  return (
    <div className="page week" aria-busy="true" aria-label="기록 불러오는 중">
      <div className="topbar">
        <span className="sk" style={{ width: 92, height: 16, marginLeft: 8 }} />
        <span className="sk" style={{ width: 88, height: 14, marginRight: 8 }} />
      </div>
      <div className="intro">
        <span className="sk" style={{ width: 120, height: 32 }} />
        <span className="sk" style={{ width: 200, height: 32 }} />
        <span className="sk" style={{ width: 128, height: 16, marginTop: 6 }} />
      </div>
      <span className="sk" style={{ height: 244, borderRadius: "var(--radius-card)" }} />
      <div className="stack">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="sk" style={{ height: 52 }} />
        ))}
      </div>
    </div>
  );
}
