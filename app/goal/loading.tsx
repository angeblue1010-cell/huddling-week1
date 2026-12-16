/** 목표 정하기를 불러오는 동안 (이미 정한 목표를 읽어 올 때): +/- 칸·마지노선·버튼 자리에 옅은 덩어리만 */
export default function GoalLoading() {
  return (
    <div className="page docked" aria-busy="true" aria-label="불러오는 중">
      <div className="topbar">
        <span className="sk" style={{ width: 72, height: 18, marginLeft: 8 }} />
      </div>
      <div className="intro">
        <span className="sk" style={{ width: 196, height: 34 }} />
        <span className="sk" style={{ width: 112, height: 16, marginTop: 4 }} />
      </div>
      <div className="stack" style={{ gap: "var(--s5)", flex: 1 }}>
        {[0, 1].map((i) => (
          <div key={i} className="field">
            <span className="sk" style={{ width: 64, height: 14 }} />
            <span className="sk" style={{ height: 80, borderRadius: "var(--radius-card)" }} />
          </div>
        ))}
        <span className="sk" style={{ height: 136, borderRadius: "var(--radius-card)" }} />
      </div>
      <div className="dock">
        <span className="sk" style={{ width: "100%", height: 56, borderRadius: "var(--radius-button)" }} />
      </div>
    </div>
  );
}
