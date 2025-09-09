// src/utils/layoutStorage.js
export const LAYOUT_KEY = 'dashboard.layout.v1';

export function loadLayout(defaultLayout = []) {
  if (typeof window === 'undefined') return defaultLayout;
  try {
    const raw = localStorage.getItem(LAYOUT_KEY);
    if (!raw) return defaultLayout;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultLayout;
    return parsed.filter((it) => it && typeof it.i === 'string');
  } catch {
    return defaultLayout;
  }
}

export function saveLayout(layout) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
  } catch {
    // quota exceeded 등 무시
  }
}

export function clearLayout() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LAYOUT_KEY);
  } catch {}
}
