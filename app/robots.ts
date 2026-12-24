import type { MetadataRoute } from "next";

/** 검색 로봇에게: 소개(랜딩)만 모으고, 사람마다 다른 화면과 실험실은 모으지 않는다 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/drafts/", "/try", "/brake", "/countdown", "/week", "/home/", "/open/"] },
    sitemap: "https://saebyeok-brake.vercel.app/sitemap.xml",
  };
}
