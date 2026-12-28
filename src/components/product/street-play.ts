import { drive, park, type Track } from "./street-motion";

type State = "ask" | "driving" | "wrong" | "right" | "after";

/** The junction: pick who goes first, watch what follows, try again. */
export function mountStreet(root: HTMLElement): void {
  // One drawing for the day and one for the night; the theme shows one of them.
  const streets = [
    ...root.querySelectorAll<SVGSVGElement>("[data-street-cars]"),
  ];
  const status = root.querySelector<HTMLElement>("[data-street-status]");
  const driving =
    root.querySelector<HTMLTemplateElement>("[data-street-driving]")?.content
      .textContent ?? "";
  if (streets.length === 0 || !status) return;

  let stop: (() => void)[] = [];
  const show = (state: State) => {
    root.dataset.state = state;
    status.textContent = state === "driving" ? driving : "";
  };
  const focus = (selector: string) =>
    root
      .querySelector<HTMLElement>(
        `[data-when~="${root.dataset.state}"] ${selector}`,
      )
      ?.focus({ preventScroll: true });

  const send = (track: Track, end: State) => {
    show("driving");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stop = streets.map((street, index) =>
      drive(street, track, {
        calm,
        onRest: () => {
          if (index > 0) return;
          show(end);
          focus(".st-result");
        },
      }),
    );
  };
  const pick = (car: string | undefined) => {
    if (root.dataset.state !== "ask") return;
    if (car === "blue") send("right", "right");
    if (car === "red") send("wrong", "wrong");
  };

  for (const button of root.querySelectorAll<HTMLElement>("[data-pick]")) {
    button.addEventListener("click", () => pick(button.dataset.pick));
  }
  for (const car of root.querySelectorAll<SVGGElement>("[data-car]")) {
    car.addEventListener("click", () => pick(car.dataset.car));
  }
  root
    .querySelector("[data-show-right]")
    ?.addEventListener("click", () => send("right", "after"));
  for (const button of root.querySelectorAll("[data-retry]")) {
    button.addEventListener("click", () => {
      for (const cancel of stop) cancel();
      streets.forEach(park);
      show("ask");
      focus("[data-pick]");
    });
  }
  root.dataset.ready = "true";
}
