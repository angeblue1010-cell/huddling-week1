/** 목표 정하기를 불러오는 동안 (이미 정한 목표를 읽어 올 때): +/- 카드·마지노선·버튼 자리에 옅은 덩어리만 */
export default function GoalLoading() {
  return (
    <div className="page docked" aria-busy="true" aria-label="불러오는 중">
      <div className="topbar">
        <span className="sk" style={{ width: 76, height: 20, marginLeft: 8 }} />
      </div>
      <div className="intro">
        <span className="sk" style={{ width: 204, height: 36 }} />
        <span className="sk" style={{ width: 128, height: 18, marginTop: 4 }} />
      </div>
      <span className="sk" style={{ height: 197, borderRadius: "var(--radius-card)" }} />
      <div className="hero-num">
        <span className="sk" style={{ width: 72, height: 20 }} />
        <span className="sk" style={{ width: 216, height: 64, margin: "4px 0" }} />
        <span className="sk" style={{ width: 168, height: 20 }} />
      </div>
      <div className="dock">
        <span className="sk" style={{ width: "100%", height: 58, borderRadius: "var(--radius-button)" }} />
      </div>
    </div>
  );
}
