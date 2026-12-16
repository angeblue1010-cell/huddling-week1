/** 3초 멈춤을 불러오는 동안: 단축어로 막 열렸을 때 하얀 빈 화면 대신, 같은 자리에 옅은 덩어리만 */
export default function BrakeLoading() {
  return (
    <div className="brake" aria-busy="true" aria-label="불러오는 중">
      <div className="brake-top">
        <span className="sk" style={{ width: 148, height: 32, borderRadius: 10 }} />
        <div className="hero-num center">
          <span className="sk" style={{ width: 64, height: 16 }} />
          <span className="sk" style={{ width: 232, height: 72, margin: "4px 0" }} />
          <span className="sk" style={{ width: 88, height: 18 }} />
        </div>
      </div>
      <div className="brake-button">
        <span className="sk" style={{ width: 188, height: 188, borderRadius: "50%" }} />
        <span className="sk" style={{ width: 104, height: 18 }} />
      </div>
    </div>
  );
}
