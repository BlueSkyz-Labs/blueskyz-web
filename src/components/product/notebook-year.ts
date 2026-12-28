/** Walks the year painting with the page: scroll moves the strip and turns ink
 * into colour. Nothing runs when the visitor prefers reduced motion, or on an
 * open foldable, where the strip would travel across the hinge. */
export function mountYear(root: HTMLElement): void {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return;
  if (matchMedia("(horizontal-viewport-segments: 2)").matches) return;

  const stage = root.querySelector<HTMLElement>("[data-year-stage]");
  const track = stage?.querySelector<HTMLElement>("[data-year-track]");
  const months = Array.from(
    root.querySelectorAll<HTMLElement>("[data-year-month]"),
  );
  if (!stage || !track || months.length === 0) return;

  root.dataset.motion = "true";

  const clamp = (value: number): number => Math.min(1, Math.max(0, value));

  let rafId: number | null = null;
  let scheduled = false;
  let io: IntersectionObserver | null = null;
  let ro: ResizeObserver | null = null;

  const update = (): void => {
    const rect = root.getBoundingClientRect();
    const stageHeight = stage.clientHeight;
    const denom = rect.height - stageHeight;
    const p = denom > 0 ? clamp(-rect.top / denom) : 0;

    const maxShift = Math.max(0, track.scrollWidth - stage.clientWidth);
    const stageWidth = stage.clientWidth;
    const trackWidth = track.scrollWidth > 0 ? track.scrollWidth : 1;
    const paint =
      clamp((p * maxShift + stageWidth * (0.35 + 0.65 * p)) / trackWidth) * 100;

    root.style.setProperty("--p", p.toFixed(4));
    root.style.setProperty("--shift", `${-p * maxShift}px`);
    root.style.setProperty("--paint", `${paint.toFixed(2)}%`);

    const threshold = paint / 100;
    months.forEach((el, i) => {
      if (threshold >= (i + 0.5) / 12) el.dataset.on = "true";
      else delete el.dataset.on;
    });
  };

  const schedule = (): void => {
    if (scheduled) return;
    scheduled = true;
    rafId = requestAnimationFrame(() => {
      scheduled = false;
      rafId = null;
      update();
    });
  };

  const onScroll = (): void => schedule();

  const attachScroll = (): void => {
    window.addEventListener("scroll", onScroll, { passive: true });
  };

  const detachScroll = (): void => {
    window.removeEventListener("scroll", onScroll);
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    scheduled = false;
  };

  io = new IntersectionObserver((entries) => {
    const entry = entries.at(-1);
    if (!entry) return;
    if (!entry.isIntersecting) {
      detachScroll();
      return;
    }
    attachScroll();
    // A jump lands here without a scroll event of its own.
    schedule();
  });
  io.observe(root);

  ro = new ResizeObserver(() => {
    update();
  });
  ro.observe(stage);

  const onReduce = (): void => {
    if (!reduce.matches) return;
    detachScroll();
    io?.disconnect();
    ro?.disconnect();
    io = null;
    ro = null;
    delete root.dataset.motion;
    root.style.removeProperty("--p");
    root.style.removeProperty("--shift");
    root.style.removeProperty("--paint");
    reduce.removeEventListener("change", onReduce);
  };

  reduce.addEventListener("change", onReduce);

  update();
}
