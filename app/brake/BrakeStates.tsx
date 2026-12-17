import Link from "next/link";
import { StateScreen } from "@/lib/ui/StateScreen";

type Open = { href: string; label: string };

/*
 * 3초 멈춤은 단축어가 인스타·유튜브를 열 때마다 띄우는 화면이다.
 * 목표가 없거나 불러오지 못해도 사람을 가두지 않는다: 늘 '그래도 열기'로 원래 앱을 열 길을 남긴다.
 */

/** 이 브라우저에 목표가 없을 때 (처음 썼거나, 로그인이 풀렸을 때) */
export function BrakeNoGoal({ open }: { open?: Open }) {
  return (
    <StateScreen
      kind="empty"
      title="아직 목표가 없어요."
      body={"일어날 시각을 정하면, 다음부터 여기서 지금 자면 몇\u00a0시간인지 보여 드릴게요."}
      action={
        <Link href="/goal" className="primary">
          목표 정하기
        </Link>
      }
      secondary={open}
    />
  );
}

/** 목표를 불러오지 못했을 때 */
export function BrakeLoadError({ retryHref, open }: { retryHref: string; open?: Open }) {
  return (
    <StateScreen
      kind="error"
      title="목표를 못 불러왔어요."
      body={"인터넷 연결을 확인하고 다시\u00a0불러와 주세요. 앱은 그냥 열어도 돼요."}
      action={
        <a href={retryHref} className="primary">
          다시 불러오기
        </a>
      }
      secondary={open}
    />
  );
}
