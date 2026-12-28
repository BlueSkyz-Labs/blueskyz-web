import tracks from "./street-tracks.json";

export type Track = "wrong" | "right";
type Entry = [string, number, number, string, number, number, number];

export function sample(track: Track, ms: number) {
  const entries = tracks[track] as Entry[];
  const pos = Math.max(0, Math.min(entries.length - 1, ms / tracks.step));
  const index = Math.floor(pos);
  const a = entries[index]!;
  const b = entries[Math.min(index + 1, entries.length - 1)]!;
  const mix = (x: number, y: number) => x + (y - x) * (pos - index);
  return {
    blue: { symbol: a[0], x: mix(a[1], b[1]), y: mix(a[2], b[2]) },
    red: { symbol: a[3], x: mix(a[4], b[4]), y: mix(a[5], b[5]) },
    front: a[6],
  };
}

function render(svg: SVGSVGElement, state: ReturnType<typeof sample>) {
  const cars = svg.querySelector<SVGGElement>("[data-cars]");
  const blue = cars?.querySelector<SVGGElement>('[data-car="blue"]');
  const red = cars?.querySelector<SVGGElement>('[data-car="red"]');
  if (!cars || !blue || !red) throw new Error("Missing car groups");
  for (const [group, car] of [
    [blue, state.blue],
    [red, state.red],
  ] as const) {
    group.setAttribute("transform", `translate(${car.x} ${car.y})`);
    const use = group.querySelector<SVGUseElement>("use");
    if (!use) throw new Error("Missing car use");
    const href = use.getAttribute("href") ?? "";
    const hash = href.indexOf("#");
    if (hash < 0 || href.slice(hash + 1) !== car.symbol)
      use.setAttribute(
        "href",
        `${hash < 0 ? href : href.slice(0, hash)}#${car.symbol}`,
      );
  }
  const top = state.front === 0 ? blue : red;
  if (cars.lastElementChild !== top) cars.appendChild(top);
}

export function park(svg: SVGSVGElement): void {
  render(svg, sample("wrong", 0));
}

export function drive(
  svg: SVGSVGElement,
  track: Track,
  options: { calm: boolean; onRest: () => void },
): () => void {
  const duration = (tracks[track].length - 1) * tracks.step;
  if (options.calm) {
    render(svg, sample(track, duration));
    options.onRest();
    return () => {};
  }
  let request = 0;
  let start: number | undefined;
  let cancelled = false;
  const tick = (now: number) => {
    if (cancelled) return;
    start ??= now;
    const elapsed = Math.min(duration, now - start);
    render(svg, sample(track, elapsed));
    if (elapsed < duration) request = requestAnimationFrame(tick);
    else options.onRest();
  };
  render(svg, sample(track, 0));
  request = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(request);
  };
}
