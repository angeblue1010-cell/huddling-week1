import { ICON_NAME, isIconApp, openHref, readIconGoal } from "@/lib/homeIcon";

/** 홈 화면 아이콘 하나의 이름 · 그림 · 여는 주소. 안내 화면(app/home)이 이 주소를 알려 준다 */
export async function GET(request: Request, { params }: RouteContext<"/open/[app]/manifest">) {
  const { app } = await params;
  const { searchParams } = new URL(request.url);
  const goal = readIconGoal(searchParams.get("wake"), searchParams.get("sleep"));
  if (!isIconApp(app) || !goal) return new Response(null, { status: 404 });

  return Response.json(
    {
      id: `/open/${app}`,
      name: ICON_NAME[app],
      short_name: ICON_NAME[app],
      start_url: openHref(app, goal),
      scope: "/",
      display: "standalone",
      background_color: "#0a0a0a",
      theme_color: "#0a0a0a",
      icons: [
        { src: `/icons/${app}-180.png`, sizes: "180x180", type: "image/png" },
        { src: `/icons/${app}-512.png`, sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
