/** 카운트다운 숫자를 채우기 전(불러오는 중, 브라우저 시각을 알기 전): 실제 숫자·카드 자리에 옅은 덩어리만 */
export function CountdownSkeleton() {
  return (
    <div className="countdown">
      <div className="hero-num">
        <span className="sk" style={{ width: 64, height: 16 }} />
        <span className="sk" style={{ width: 232, height: 72, margin: "4px 0" }} />
        <span className="sk" style={{ width: 88, height: 18 }} />
      </div>
      <span className="sk" style={{ height: 212, borderRadius: "var(--radius-card)" }} />
    </div>
  );
}
