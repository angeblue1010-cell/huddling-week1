/** 3초 멈춤을 불러오는 동안: 단축어로 막 열렸을 때 하얀 빈 화면 대신, 같은 자리에 옅은 덩어리만 */
export default function BrakeLoading() {
  return (
    <div className="brake" aria-busy="true" aria-label="불러오는 중">
      <div className="brake-top">
        <span className="sk" style={{ width: 164, height: 36, borderRadius: 12 }} />
        <div className="hero-num center">
          <span className="sk" style={{ width: 76, height: 20 }} />
          <span className="sk" style={{ width: 264, height: 84, margin: "4px 0" }} />
          <span className="sk" style={{ width: 96, height: 22 }} />
        </div>
      </div>
      <div className="brake-button">
        <span className="sk" style={{ width: 216, height: 216, borderRadius: "50%" }} />
        <span className="sk" style={{ width: 116, height: 24 }} />
      </div>
    </div>
  );
}
