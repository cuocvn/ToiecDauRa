/**
 * Hash-based router for the 3 views (M2.1):
 * - #hub
 * - #original?section=<sectionId>&q=<questionId>
 * - #variants?section=<sectionId>&q=<variantId>
 */

const VALID_VIEWS = new Set(["hub", "original", "variants", "mock", "vocab", "tricks", "formulas"]);

export function parseRoute(hashStr = "") {
  const cleaned = String(hashStr || "").replace(/^#\/?/, "");
  const [rawView, rawQuery = ""] = cleaned.split("?");
  const view = VALID_VIEWS.has(rawView) ? rawView : "hub";
  const params = new URLSearchParams(rawQuery);
  const section = params.get("section") || "all";
  const q = params.get("q") || null;
  if (view === "formulas" || view === "tricks") {
    return { view, section, q, topic: params.get("topic") || "all" };
  }
  return { view, section, q };
}

export function buildHash(view, { section = "all", q = null, topic = null } = {}) {
  const safeView = VALID_VIEWS.has(view) ? view : "hub";
  if (safeView === "hub") return "#hub";
  const params = new URLSearchParams();
  if (safeView === "formulas" || safeView === "tricks") {
    if (topic && topic !== "all") params.set("topic", topic);
  } else {
    if (section && section !== "all") params.set("section", section);
    if (q) params.set("q", q);
  }
  const qs = params.toString();
  return qs ? `#${safeView}?${qs}` : `#${safeView}`;
}

export function createRouter(win = globalThis.window) {
  const listeners = new Set();

  function current() {
    return parseRoute(win?.location?.hash || "#hub");
  }

  function navigate(view, opts = {}) {
    const nextHash = buildHash(view, opts);
    if (win?.location) {
      if (win.location.hash !== nextHash) {
        win.location.hash = nextHash;
      } else {
        emit();
      }
    }
    return parseRoute(nextHash);
  }

  function emit() {
    const route = current();
    for (const fn of listeners) fn(route);
  }

  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("hashchange", emit);
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return { current, navigate, subscribe };
}
