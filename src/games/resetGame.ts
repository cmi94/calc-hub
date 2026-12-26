import type { Slug } from "./catalog";

// useJourney falls back to the older key when its current save is absent.
// Erase that older snapshot first. Other games, the library and analytics stay intact.
const records = {
  bungeoppang: { keys: ["dgy:night-bus:v1"], contents: "가게와 장비, 재료, 단골 수첩, 최고 기록" },
  career: { keys: ["dagyesan.career.1", "dagyesan.career.2"], contents: "직급과 급여, 완주 혜택, 최고 점수" },
  home: { keys: ["dagyesan.home.1", "dagyesan.home.2"], contents: "집과 가구, 완주 혜택, 최고 점수" },
  dealer: { keys: ["dagyesan.dealer.v1"], contents: "차량과 전시장, 메달, 최고 기록" },
  chicken: { keys: ["dagyesan.chicken.v1"], contents: "가게와 장비, 메달, 최고 기록" },
  love: { keys: ["dagyesan.love.v1"], contents: "촬영한 필름, 완주 혜택, 모은 결말" },
  life: { keys: ["dagyesan.life.v1"], contents: "여행 기록과 편지, 완주 혜택, 모은 결말" },
} as const satisfies Record<Slug, { keys: readonly string[]; contents: string }>;

export const resetContents = (slug: Slug) => records[slug].contents;

export function eraseProgress(slug: Slug) {
  const keys = records[slug].keys;
  try {
    const storage = window.localStorage;
    for (const key of keys) storage.removeItem(key);
  } catch {
    // Some browsers deny storage access. A fresh session can still run in memory.
    try {
      if (keys.some((key) => window.localStorage.getItem(key) !== null)) return "blocked";
    } catch {
      return "temporary";
    }
    return "temporary";
  }
  return "cleared";
}
