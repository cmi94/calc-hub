import { type Calculator } from "@/content/calculators";
import { CALCULATORS } from "@/lib/data/categories";
import { matchesInitials } from "@/lib/utils/hangul";
import { CAT_META } from "@/lib/calcMeta";

const words = new Map(CALCULATORS.map((c) => ["/" + c.slug, c.tags.join(" ")]));
const more: Record<string, string> = {
  salary: "월급 실수령 연봉 세후",
  mortgage: "주담대 원리금 이자",
  severance: "퇴사 퇴직 정산",
  bac: "술 음주 운전 알코올",
  "property-acquisition-tax": "취등록세",
  "car-installment": "차값 신차 중고차",
  "life-remaining": "기대수명 남은날",
  "lotto-probability": "로또확률",
};
export function matchesCalculator(c: Calculator, q: string) {
  const compact = (s: string) =>
    s
      .normalize("NFC")
      .replace(/[\s·_-]/g, "")
      .toLowerCase();
  const haystack = [c.name, c.description, CAT_META[c.category]?.name, words.get(c.path), more[c.id], c.path]
    .filter(Boolean)
    .map((s) => compact(s!));
  return q
    .trim()
    .split(/\s+/)
    .every((word) => haystack.some((s) => matchesInitials(s, compact(word))));
}
