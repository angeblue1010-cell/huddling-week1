import type { MetadataRoute } from "next";

/** 검색에 올릴 주소는 소개(랜딩) 하나 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://saebyeok-brake.vercel.app/", changeFrequency: "monthly", priority: 1 }];
}
