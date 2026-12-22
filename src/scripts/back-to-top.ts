export function initBackToTop(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const anchor =
    document.querySelector<HTMLAnchorElement>("[data-back-to-top]");
  if (!anchor) return;

  const navEl = anchor.closest<HTMLElement>(".back-to-top-nav");
  if (!navEl) return;
  const nav: HTMLElement = navEl;

  const SHOW_AFTER = 600;
  const SCROLL_DELTA = 4;
  const IDLE_MS = 3000;

  let lastY = window.scrollY;
  let shown = false;
  let idleTimer: number | undefined;
  let rafId = 0;
  let current = 0;
  let target = 0;
  let cachedLift = -1;

  const motionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : undefined;
  const reduced = (): boolean => motionQuery?.matches ?? false;

  function isFormFieldFocused(): boolean {
    const active = document.activeElement as HTMLElement | null;
    return !!active?.matches?.("input, textarea, select");
  }

  function clearIdle(): void {
    if (idleTimer !== undefined) {
      window.clearTimeout(idleTimer);
      idleTimer = undefined;
    }
  }

  function hasFocus(): boolean {
    return nav.contains(document.activeElement);
  }

  function restartIdle(): void {
    clearIdle();
    idleTimer = window.setTimeout(() => {
      idleTimer = undefined;
      if (hasFocus()) restartIdle();
      else setShown(false);
    }, IDLE_MS);
  }

  // Clear whatever is already parked in the bottom corner: a fixed journey
  // bar, or the floating feedback link while it is on screen.
  function syncLift(): void {
    let lift = 0;
    for (const el of document.querySelectorAll<HTMLElement>(
      "[data-journey-bar], [data-feedback-open]",
    )) {
      if (el.classList.contains("fb-is-hidden")) continue;
      if (window.getComputedStyle(el).position !== "fixed") continue;
      const { top, height } = el.getBoundingClientRect();
      if (height === 0) continue; // display:none (the feedback link on phones)
      lift = Math.max(lift, Math.ceil(window.innerHeight - top) - 12);
    }
    lift = Math.max(0, lift);
    if (lift !== cachedLift) {
      cachedLift = lift;
      nav.style.setProperty("--btt-lift", `${lift}px`);
    }
  }

  function setShown(next: boolean): void {
    if (next) syncLift();
    if (shown === next) return;
    shown = next;
    nav.classList.toggle("is-on", shown);
    if (!shown) clearIdle();
  }

  function getProgress(): number {
    const max = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function schedulePaint(): void {
    if (!rafId) rafId = window.requestAnimationFrame(paint);
  }

  function paint(): void {
    rafId = 0;
    target = getProgress();
    syncLift();

    if (reduced()) {
      current = target;
    } else {
      current += (target - current) * 0.25;
      if (Math.abs(target - current) < 0.002) current = target;
    }

    const value = Math.min(1, Math.max(0, current));
    nav.style.setProperty("--btt-progress", value.toFixed(4));

    if (current !== target) schedulePaint();
  }

  function onScroll(): void {
    const y = window.scrollY;
    const delta = y - lastY;

    if (isFormFieldFocused() || y <= SHOW_AFTER) {
      setShown(false);
      clearIdle();
    } else if (delta < -SCROLL_DELTA) {
      setShown(true);
      restartIdle();
    } else if (delta > SCROLL_DELTA && !hasFocus()) {
      setShown(false);
      clearIdle();
    } else if (shown && delta < 0) {
      restartIdle();
    }

    lastY = y;
    schedulePaint();
  }

  function onFocusIn(event: FocusEvent): void {
    const el = event.target as HTMLElement | null;
    if (el?.matches?.("input, textarea, select")) {
      setShown(false);
      clearIdle();
    }
  }

  function onClick(event: MouseEvent): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reduced() ? "auto" : "smooth",
    });

    const main = document.getElementById("main-content");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }

    schedulePaint();
  }

  anchor.addEventListener("click", onClick);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("focusin", onFocusIn, true);
  window.addEventListener("resize", schedulePaint, { passive: true });
  // The feedback link can fade in after scrolling has stopped.
  document.addEventListener("transitionend", (event) => {
    if (
      event.target instanceof Element &&
      event.target.matches("[data-feedback-open]")
    )
      schedulePaint();
  });
  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", schedulePaint);
  }

  syncLift();
  schedulePaint();
}
