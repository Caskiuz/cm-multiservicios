export const SCROLL_LOCK_EVENT = "cm:scroll-lock";

export function setPageScrollLocked(locked: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("scroll-locked", locked);
  window.dispatchEvent(new CustomEvent(SCROLL_LOCK_EVENT, { detail: locked }));
}
