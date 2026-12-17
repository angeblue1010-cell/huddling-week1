import type { Metadata } from "next";
import Link from "next/link";
import { StateScreen } from "@/lib/ui/StateScreen";

export const metadata: Metadata = { title: "없는 화면" };

export default function NotFound() {
  return (
    <StateScreen
      kind="empty"
      title="여긴 아무것도 없어요."
      body="주소가 바뀌었거나 없는 화면이에요."
      action={
        <Link href="/" className="primary">
          처음으로
        </Link>
      }
    />
  );
}
