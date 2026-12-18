/**
 * 10 Major Cultivation Realms × 10 Stages each (= 100 total stages, 0–100):
 * - Level 0: Phàm Nhân (Chưa nhập môn)
 * - Level 1..10:  Luyện Khí (Tầng 1..10)
 * - Level 11..20: Trúc Cơ (Tầng 1..10)
 * ...
 * - Level 91..100: Đại La Kim Tiên (Tầng 1..10, khóa ở 100 🔒)
 */

export const STAGES_PER_REALM = 10;
export const MAJOR_REALM_COUNT = 10;
export const MAX_REALM_LEVEL = STAGES_PER_REALM * MAJOR_REALM_COUNT; // 100

export const REALMS = [
  { level: 0,  name: "Phàm Nhân",        bg: "#E9E5DC", fg: "#4B4E4B", border: "#B7B3A7" },
  { level: 1,  name: "Luyện Khí",        bg: "#E2EFEA", fg: "#1C5A46", border: "#8EC3B0" },
  { level: 2,  name: "Trúc Cơ",          bg: "#D6ECE8", fg: "#0F6258", border: "#66B5A7" },
  { level: 3,  name: "Kim Đan",          bg: "#F8EED3", fg: "#7D580A", border: "#D6B15C" },
  { level: 4,  name: "Nguyên Anh",       bg: "#E4E8F6", fg: "#2C4285", border: "#8A9ED6" },
  { level: 5,  name: "Hóa Thần",         bg: "#EDE3F5", fg: "#5C2C82", border: "#B089CF" },
  { level: 6,  name: "Luyện Hư",         bg: "#DCEEF2", fg: "#17576A", border: "#6FAEC0" },
  { level: 7,  name: "Hợp Thể",          bg: "#F6E5DD", fg: "#8C3B1F", border: "#D4937A" },
  { level: 8,  name: "Đại Thừa",         bg: "#F4DFE4", fg: "#85223D", border: "#CC7A91" },
  { level: 9,  name: "Độ Kiếp",          bg: "#F7DCD9", fg: "#9C2419", border: "#C0392B" },
  { level: 10, name: "Đại La Kim Tiên",  bg: "#FFF3C4", fg: "#7A4F00", border: "#D4A017", lockedIcon: "🔒" }
];

export function getRealm(totalLevel = 0) {
  const lvl = Math.max(0, Math.min(MAX_REALM_LEVEL, Math.floor(Number(totalLevel) || 0)));
  if (lvl === 0) {
    return {
      ...REALMS[0],
      totalLevel: 0,
      majorIndex: 0,
      stage: 0,
      fullLabel: "Phàm Nhân"
    };
  }
  const majorIndex = Math.ceil(lvl / STAGES_PER_REALM); // 1..10
  const stage = ((lvl - 1) % STAGES_PER_REALM) + 1;     // 1..10
  const base = REALMS[majorIndex] || REALMS[REALMS.length - 1];
  return {
    ...base,
    totalLevel: lvl,
    majorIndex,
    stage,
    fullLabel: `${base.name} · Tầng ${stage}/${STAGES_PER_REALM}`
  };
}

export function renderRealmBadgeHtml(totalLevel = 0, locked = false, idAttr = "") {
  const r = getRealm(totalLevel);
  const isLocked = locked || r.totalLevel >= MAX_REALM_LEVEL;
  const lockPart = isLocked ? ` <span aria-label="Đã khóa cảnh giới">🔒</span>` : "";
  const idStr = idAttr ? ` id="${idAttr}"` : "";
  const text = r.totalLevel === 0 ? `Cấp 0 · ${r.name}` : `${r.name} · Tầng ${r.stage}/10`;
  return `<span${idStr} class="realm-badge realm-lvl-${r.majorIndex}">${text}${lockPart}</span>`;
}
