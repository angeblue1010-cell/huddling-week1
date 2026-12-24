"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAnonClient } from "@/lib/supabase/anon";
import { ADMIN_COOKIE, MINE_COOKIE } from "./stats";

export type GateState = { error?: string };

const DAY = 60 * 60 * 24;
const SECURE = process.env.NODE_ENV === "production";

const ERRORS: Record<string, string> = {
  link: "이 링크는 이미 썼거나 하루가 지났어요.",
  length: "비밀번호는 8자 이상, 너무 길지 않게 정해 주세요.",
  wrong: "비밀번호가 맞지 않아요.",
  blocked: "여러 번 틀려서 잠갔어요. 15분 뒤에 다시 해 주세요.",
  unset: "아직 비밀번호를 정하지 않았어요. 받은 링크로 열어 주세요.",
};

/** 비밀번호 확인은 데이터베이스가 한다. 맞으면 받은 표를 이 기기에 두고 숫자 화면으로 간다 */
async function enter(fn: "admin_setup" | "admin_login", args: Record<string, string>): Promise<GateState> {
  const { data, error } = await createAnonClient().rpc(fn, args);
  if (error) console.error("관리자 들어가기 실패", error.code, error.message);
  if (!data?.token) return { error: ERRORS[data?.error] ?? "지금은 들어갈 수 없어요. 잠시 뒤에 다시 눌러 주세요." };
  (await cookies()).set(ADMIN_COOKIE, data.token, { path: "/admin", maxAge: 30 * DAY, httpOnly: true, sameSite: "lax", secure: SECURE });
  redirect("/admin");
}

export async function setPassword(_prev: GateState, form: FormData): Promise<GateState> {
  const password = String(form.get("password") ?? "");
  if (password !== String(form.get("again") ?? "")) return { error: "두 칸이 서로 달라요. 다시 적어 주세요." };
  return enter("admin_setup", { code: String(form.get("code") ?? ""), password });
}

export async function login(_prev: GateState, form: FormData): Promise<GateState> {
  return enter("admin_login", { password: String(form.get("password") ?? "") });
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token) await createAnonClient().rpc("admin_logout", { token });
  jar.delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

/** 이 기기에서 들어간 방문을 세지 않기 / 다시 세기 */
export async function toggleMine() {
  const jar = await cookies();
  if (jar.has(MINE_COOKIE)) jar.delete({ name: MINE_COOKIE, path: "/" });
  else jar.set(MINE_COOKIE, "1", { path: "/", maxAge: 365 * DAY, httpOnly: true, sameSite: "lax", secure: SECURE });
}
