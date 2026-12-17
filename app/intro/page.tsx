import { permanentRedirect } from "next/navigation";

/** 랜딩은 이제 언제나 `/`에 있다. 예전에 나눈 주소(/intro)도 거기로 보낸다 */
export default function Intro() {
  permanentRedirect("/");
}
