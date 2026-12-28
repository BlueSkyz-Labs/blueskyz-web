/** The practice page: today's solar term, the date seal, and one line that
 * never leaves the field it was typed in. */
const FOLDED = [
  "M0 0H4V6H0ZM2 1.9V4.1",
  "M0.6 0H2V6M0 6H4",
  "M0 0.95V0H4V3H0V6H4",
  "M0 0.95V0H4V6H0V5.05M1.6 3H4",
  "M0 0V3.6H4M4 0V6",
  "M4 0H0V3H4V6H0",
  "M4 0.95V0H0V6H4V3H0",
  "M0 1.7V0H4V3H2V6",
  "M0 0H4V6H0ZM0 3H4",
  "M4 3H0V0H4V6H0V5.05",
];
const RAD = Math.PI / 180;

/** Apparent solar longitude in degrees (Meeus, chapter 25, low precision). */
export function solarLongitude(date: Date): number {
  const t = (date.getTime() / 86_400_000 + 2_440_587.5 - 2_451_545) / 36_525;
  const mean = 280.46646 + 36_000.76983 * t;
  const anomaly = (357.52911 + 35_999.05029 * t) * RAD;
  const centre =
    (1.914602 - 0.004817 * t) * Math.sin(anomaly) +
    0.019993 * Math.sin(2 * anomaly) +
    0.000289 * Math.sin(3 * anomaly);
  const node = (125.04 - 1934.136 * t) * RAD;
  const longitude = mean + centre - 0.00569 - 0.00478 * Math.sin(node);
  return ((longitude % 360) + 360) % 360;
}

/** 0 is Lập Xuân. A term belongs to the whole day it begins on. */
export function termIndex(day: Date): number {
  const end = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    23,
    59,
    59,
  );
  return Math.floor(((solarLongitude(end) + 45) % 360) / 15);
}

export function sealPaths(day: Date, monthFirst: boolean): string[] {
  const dd = String(day.getDate()).padStart(2, "0");
  const mm = String(day.getMonth() + 1).padStart(2, "0");
  return [...(monthFirst ? mm + dd : dd + mm)].map((figure, i) => {
    const x = 20.2 + (i % 2) * 45.6;
    const y = 20 + Math.floor(i / 2) * 45.7;
    const px = (value: string) => (x + Number(value) * 8.5).toFixed(1);
    const py = (value: string) => (y + Number(value) * 5.72).toFixed(1);
    return (FOLDED[Number(figure)] ?? "")
      .replace(
        /M([\d.]+) ([\d.]+)/g,
        (_, a: string, b: string) => `M${px(a)} ${py(b)}`,
      )
      .replace(/H([\d.]+)/g, (_, a: string) => `H${px(a)}`)
      .replace(/V([\d.]+)/g, (_, b: string) => `V${py(b)}`);
  });
}

export function mountTry(root: HTMLElement): void {
  const find = <T extends Element>(name: string) =>
    root.querySelector<T>(`[data-try-${name}]`);
  const field = find<HTMLTextAreaElement>("field");
  const close = find<HTMLButtonElement>("close");
  const again = find<HTMLButtonElement>("again");
  const status = find<HTMLElement>("status");
  const scene = find<HTMLImageElement>("scene");
  const kept = find<HTMLElement>("kept");
  const body = find<HTMLElement>("body");
  const figures = find<SVGGElement>("figures");
  const closed = find<HTMLElement>("closed");
  const day = find<HTMLElement>("day");
  const month = find<HTMLElement>("month");
  if (!field || !close || !again || !status || !scene || !kept || !body) return;
  if (!figures || !closed || !day || !month) return;

  const { lang = "en", art = "", empty = "", monthFirst } = root.dataset;
  const terms = JSON.parse(root.dataset.terms ?? "[]") as string[];
  const slugs = JSON.parse(root.dataset.slugs ?? "[]") as string[];
  const now = new Date();
  const term = termIndex(now);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, options).format(now);

  day.textContent = String(now.getDate());
  month.textContent = `${format({ month: "long" })} · ${format({ weekday: "long" })}`;
  body.textContent = (body.dataset.template ?? "").replace(
    "{term}",
    terms[term] ?? "",
  );
  for (const d of sealPaths(now, monthFirst === "true")) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    figures.append(path);
  }

  const night = now.getHours() < 6 || now.getHours() >= 18;
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      scene.src = `${art}/term-${slugs[term]}-${night ? "night" : "day"}.webp`;
    },
    { rootMargin: "600px" },
  );
  near.observe(root);

  const closePage = () => {
    const line = field.value.trim();
    status.textContent = line ? "" : empty;
    if (!line) {
      field.focus();
      return;
    }
    kept.textContent = line;
    root.dataset.state = "closed";
    closed.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.scrollIntoView({
      block: "center",
      behavior: calm ? "auto" : "smooth",
    });
  };
  close.addEventListener("click", closePage);
  field.addEventListener("input", () => {
    status.textContent = "";
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) closePage();
  });
  again.addEventListener("click", () => {
    field.value = "";
    kept.textContent = "";
    root.dataset.state = "open";
    field.focus();
  });
  root.dataset.state = "open";
  root.dataset.ready = "true";
}
