/** 카운트다운 숫자를 채우기 전(불러오는 중, 브라우저 시각을 알기 전): 실제 숫자·카드 자리에 옅은 덩어리만 */
export function CountdownSkeleton() {
  return (
    <div className="countdown">
      <div className="hero-num">
        <span className="sk" style={{ width: 76, height: 20 }} />
        <span className="sk" style={{ width: 264, height: 84, margin: "4px 0" }} />
        <span className="sk" style={{ width: 96, height: 22 }} />
      </div>
      <span className="sk" style={{ height: 242, borderRadius: "var(--radius-card)" }} />
    </div>
  );
}
