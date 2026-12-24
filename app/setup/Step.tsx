/** 안내의 한 단계: 번호 · 할 일 이름 · 한 줄 설명 */
export function Step({ n, name, children }: { n: number; name: string; children: React.ReactNode }) {
  return (
    <li className="step">
      <span className="step-n" aria-hidden="true">
        {n}
      </span>
      <div className="step-main">
        <p className="step-name">{name}</p>
        <div className="step-text">{children}</div>
      </div>
    </li>
  );
}
